/**
 * Runs public/sw.js itself, with a stand-in for the browser's caches and network, to check
 * what it keeps as "the app's page". That saved page is what opens with no signal, so a
 * privacy or support page must never be saved in its place.
 */
const fs = require("fs") as { readFileSync: (file: string, encoding: "utf8") => string };
const vm = require("vm") as { runInNewContext: (code: string, sandbox: object) => unknown };

const ORIGIN = "https://example.test";
const SCOPE = "/apron-pocket/";
const APP_PAGE = '<!doctype html><title>Apron Pocket</title><div id="root"></div><script src="/apron-pocket/_expo/static/js/web/entry-abc.js"></script>';
const PRIVACY = "<!doctype html><title>Privacy policy · Apron Pocket</title><h1>Privacy policy</h1>";
const SUPPORT = "<!doctype html><title>Help and support · Apron Pocket</title><h1>Help and support</h1>";

type Reply = { status: number; body: string };
type Listener = (event: FetchEvent) => void;
type FetchEvent = { request: { url: string; method: string; mode: string }; respondWith: (reply: Promise<Response>) => void };

function startWorker(site: Record<string, Reply>) {
  const stores = new Map<string, Map<string, Response>>();
  const listeners = new Map<string, Listener>();
  let online = true;
  const keyOf = (request: string | { url: string }) => new URL(typeof request === "string" ? request : request.url, ORIGIN).href;

  const fetchStub = async (request: string | { url: string }) => {
    if (!online) throw new TypeError("offline");
    const path = new URL(keyOf(request)).pathname;
    const reply = site[path] ?? { status: 404, body: APP_PAGE };
    return new Response(reply.body, { status: reply.status, headers: { "content-type": "text/html" } });
  };

  const caches = {
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name)!;
      return {
        put: async (request: string | { url: string }, response: Response) => void store.set(keyOf(request), response),
        match: async (request: string | { url: string }) => store.get(keyOf(request))?.clone(),
        add: async (request: string | { url: string }) => void store.set(keyOf(request), await fetchStub(request)),
        keys: async () => [...store.keys()].map((url) => ({ url })),
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name: string) => stores.delete(name),
  };

  const self = {
    registration: { scope: ORIGIN + SCOPE },
    location: { origin: ORIGIN },
    clients: { claim: async () => undefined },
    skipWaiting: async () => undefined,
    addEventListener: (type: string, listener: Listener) => void listeners.set(type, listener),
  };

  vm.runInNewContext(fs.readFileSync("public/sw.js", "utf8"), {
    self,
    caches,
    fetch: fetchStub,
    URL,
    Request: class { url: string; constructor(url: string) { this.url = new URL(url, ORIGIN).href; } },
    Response,
    Set,
    Promise,
    Date,
  });

  async function visit(path: string, mode = "navigate"): Promise<{ status: number; text: string }> {
    let reply: Promise<Response> | undefined;
    listeners.get("fetch")!({ request: { url: ORIGIN + path, method: "GET", mode }, respondWith: (value) => void (reply = value) });
    if (!reply) throw new Error(`The worker left ${path} to the browser`);
    const response = await reply;
    return { status: response.status, text: await response.text() };
  }

  async function install() {
    await new Promise<void>((resolve, reject) => {
      listeners.get("install")!({ waitUntil: (work: Promise<unknown>) => void work.then(() => resolve(), reject) } as never);
    });
  }

  return { visit, install, goOffline: () => void (online = false), goOnline: () => void (online = true) };
}

const site: Record<string, Reply> = {
  [SCOPE]: { status: 200, body: APP_PAGE },
  [`${SCOPE}index.html`]: { status: 200, body: APP_PAGE },
  [`${SCOPE}privacy.html`]: { status: 200, body: PRIVACY },
  [`${SCOPE}privacy`]: { status: 200, body: PRIVACY },
  [`${SCOPE}support.html`]: { status: 200, body: SUPPORT },
  [`${SCOPE}support`]: { status: 200, body: SUPPORT },
  [`${SCOPE}version.json`]: { status: 200, body: '{"build":"x"}' },
};

describe("the offline worker and the plain pages", () => {
  test("with no signal the app opens from its saved page", async () => {
    const worker = startWorker(site);
    await worker.install();
    expect((await worker.visit(SCOPE)).text).toBe(APP_PAGE);
    worker.goOffline();
    expect((await worker.visit(SCOPE)).text).toBe(APP_PAGE);
    expect((await worker.visit(`${SCOPE}history`)).text).toBe(APP_PAGE);
  });

  test.each(["privacy.html", "privacy", "support.html", "support"])("reading %s never replaces the app's saved page", async (name) => {
    const worker = startWorker(site);
    await worker.install();
    await worker.visit(SCOPE);
    const page = await worker.visit(SCOPE + name);
    expect(page.status).toBe(200);
    expect(page.text).toContain(name.startsWith("privacy") ? "Privacy policy" : "Help and support");
    worker.goOffline();
    // The app still opens, at its own address and at a deep link.
    expect((await worker.visit(SCOPE)).text).toBe(APP_PAGE);
    expect((await worker.visit(`${SCOPE}budget`)).text).toBe(APP_PAGE);
  });

  test("a plain page that was read once still opens with no signal", async () => {
    const worker = startWorker(site);
    await worker.install();
    await worker.visit(`${SCOPE}privacy.html`);
    worker.goOffline();
    expect((await worker.visit(`${SCOPE}privacy.html`)).text).toBe(PRIVACY);
  });

  test("a plain page that was never read fails with no signal, and does not show the app in its place", async () => {
    const worker = startWorker(site);
    await worker.install();
    worker.goOffline();
    await expect(worker.visit(`${SCOPE}support.html`)).rejects.toThrow("offline");
  });
});
