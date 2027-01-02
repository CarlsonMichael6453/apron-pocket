import { FEEDBACK_EMAIL } from "../src/config/feedback";
import { PRO_OPEN } from "../src/config/pro";
import { CONTACT_EMAIL, LEGAL_PAGES, legalPageHtml, NO_PURCHASES_LINE, PRIVACY_PAGE, PUBLISHER, SUPPORT_PAGE } from "../src/legal/pages";

const fs = require("fs") as {
  readFileSync: (file: string, encoding: "utf8") => string;
  writeFileSync: (file: string, text: string) => void;
  existsSync: (file: string) => boolean;
};

/** Every word of a page, in one line. */
function words(page: typeof PRIVACY_PAGE): string {
  return [page.title, page.intro, ...page.sections.flatMap((section) => [section.heading, ...section.body])].join(" ");
}

describe("privacy policy and support page", () => {
  test("the pages the stores link to are the same words the app shows", () => {
    // After editing src/legal/pages.ts, write the two files again with:
    //   WRITE_LEGAL_PAGES=1 npm test -- legalPages
    for (const page of LEGAL_PAGES) {
      const file = `public/${page.file}`;
      const html = legalPageHtml(page);
      if (process.env.WRITE_LEGAL_PAGES === "1") fs.writeFileSync(file, html);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.readFileSync(file, "utf8")).toBe(html);
    }
  });

  test("both pages give the address Send feedback uses, as a mail link", () => {
    expect(CONTACT_EMAIL).toBe(FEEDBACK_EMAIL);
    for (const page of LEGAL_PAGES) {
      expect(words(page)).toContain(FEEDBACK_EMAIL);
      expect(legalPageHtml(page)).toContain(`<a href="mailto:${FEEDBACK_EMAIL}">${FEEDBACK_EMAIL}</a>`);
    }
  });

  test("the policy says who makes the app and covers what a store asks about", () => {
    const text = words(PRIVACY_PAGE);
    expect(text).toContain(PUBLISHER);
    for (const phrase of [
      "no account",
      "does not upload",
      "no ads, no analytics and no trackers",
      "not encrypted",
      "GitHub Pages",
      "no cookies",
      "Delete all data",
      "not directed at children",
    ]) {
      expect(text).toContain(phrase);
    }
    expect(PRIVACY_PAGE.updated).toMatch(/^Last updated [A-Z][a-z]+ \d{1,2}, \d{4}$/);
  });

  test("the policy only says nothing is sold while nothing is sold", () => {
    // When purchases are built and PRO_OPEN is turned off, the policy has to name the store
    // and any purchase service before this passes again.
    expect(words(PRIVACY_PAGE).includes(NO_PURCHASES_LINE)).toBe(PRO_OPEN);
  });

  test("the support page names the buttons the way Settings does", () => {
    const settings = fs.readFileSync("app/(tabs)/settings.tsx", "utf8");
    const text = words(SUPPORT_PAGE);
    for (const label of ["Send feedback", "Save a backup", "Restore from backup", "Delete all data"]) {
      expect(text).toContain(label);
      expect(settings).toContain(label);
    }
  });

  test("the plain pages load nothing from anywhere else, and their words need no script", () => {
    for (const page of LEGAL_PAGES) {
      const html = legalPageHtml(page);
      expect(html).not.toMatch(/(?:src|href)="https?:/i);
      expect(html).not.toMatch(/<script[^>]+src=/i);
      expect(html).not.toMatch(/fetch\(|XMLHttpRequest|document\.cookie|localStorage/);
      // One script, after the words: it only asks an already-installed offline worker to update.
      expect(html.match(/<script/g)).toHaveLength(1);
      expect(html.indexOf("<script")).toBeGreaterThan(html.indexOf("</main>"));
      expect(html).toContain("navigator.serviceWorker.getRegistration()");
      expect(html).not.toMatch(/serviceWorker\.register/);
      expect(html).toContain('<a href="./">');
      expect(html.startsWith("<!doctype html>")).toBe(true);
    }
    expect(legalPageHtml(SUPPORT_PAGE)).toContain('<a href="privacy.html">the privacy policy</a>');
    expect(legalPageHtml(PRIVACY_PAGE)).toContain('<a href="support.html">Help and support</a>');
  });

  test("text is escaped before it becomes a page", () => {
    const html = legalPageHtml({ ...SUPPORT_PAGE, title: "A <b> & \"c\"", sections: [{ heading: "1 < 2", body: ["x & y"] }] });
    expect(html).toContain("<h1>A &lt;b&gt; &amp; &quot;c&quot;</h1>");
    expect(html).toContain("<h2>1 &lt; 2</h2>");
    expect(html).toContain("<p>x &amp; y</p>");
  });

  test("Settings opens both, and the app has a screen for each", () => {
    const settings = fs.readFileSync("app/(tabs)/settings.tsx", "utf8");
    expect(settings).toContain('router.push("/about/privacy")');
    expect(settings).toContain('router.push("/about/support")');
    expect(fs.readFileSync("app/about/privacy.tsx", "utf8")).toContain("PRIVACY_PAGE");
    expect(fs.readFileSync("app/about/support.tsx", "utf8")).toContain("SUPPORT_PAGE");
    const layout = fs.readFileSync("app/_layout.tsx", "utf8");
    expect(layout).toContain('name="about/privacy"');
    expect(layout).toContain('name="about/support"');
  });
});
