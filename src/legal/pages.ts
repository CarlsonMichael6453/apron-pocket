import { FEEDBACK_EMAIL } from "../config/feedback";

/**
 * The privacy policy and the support page. This file is the only place their words are
 * written. The app shows them on its own screens (app/about/), and the web copy also serves
 * them as plain pages, public/privacy.html and public/support.html, which are the addresses
 * the App Store and Google Play ask for. __tests__/legalPages.test.ts fails when those two
 * files fall behind this text, and says how to write them again.
 */

export type LegalSection = { heading: string; body: string[] };

export type LegalPage = {
  /** File name under public/, served beside the app. */
  file: string;
  title: string;
  /** Shown under the title. */
  updated: string;
  intro: string;
  sections: LegalSection[];
};

/** Who publishes the app. */
export const PUBLISHER = "KoiFlame Studios";

/** Where questions go. The same address Send feedback uses. */
export const CONTACT_EMAIL = FEEDBACK_EMAIL;

/**
 * Said in the privacy policy while the app sells nothing. Once purchases exist the policy
 * has to say who handles them, and legalPages.test.ts fails until this sentence is replaced.
 */
export const NO_PURCHASES_LINE = "This version of Apron Pocket has nothing to buy and takes no payments.";

export const PRIVACY_PAGE: LegalPage = {
  file: "privacy.html",
  title: "Privacy policy",
  updated: "Last updated January 1, 2027",
  intro: `Apron Pocket is a personal notebook for restaurant shifts, tips and a weekly budget, made by ${PUBLISHER}. This page says what the app keeps, where it keeps it, and what leaves your device.`,
  sections: [
    {
      heading: "The short version",
      body: [
        "Apron Pocket has no account and no sign-in.",
        "What you enter stays on your device. Apron Pocket does not upload it, and we cannot see it.",
        "The app has no ads, no analytics and no trackers.",
      ],
    },
    {
      heading: "What the app stores",
      body: [
        "Apron Pocket stores what you type into it: profiles and roles, shifts, hours, wages, tips and tip-outs, savings goals, bills, envelopes and other budget entries, pay stub figures, and your settings.",
        "If you choose to keep a photo of a pay stub, the photo is stored with that stub. Keeping photos is off until you turn it on for a stub.",
      ],
    },
    {
      heading: "Where it is stored",
      body: [
        "In the phone apps, your records are kept in the app’s own storage on your phone. If you back up your phone, your records may be part of that backup.",
        "In the web copy, your records are kept in your browser’s storage for this site. Clearing this site’s data in your browser deletes them. On an iPhone, a copy added to the Home Screen keeps its own records, separate from a Safari tab.",
      ],
    },
    {
      heading: "What leaves your device",
      body: [
        "Nothing, unless you send it yourself.",
        "Backups and exports. When you save a backup or a CSV, the app makes a file and hands it to you. A backup is not encrypted and holds every profile and any saved pay stub photos, so keep it somewhere private. Where the file goes next is up to you.",
        `Feedback. Send feedback opens your own mail app with a message addressed to ${CONTACT_EMAIL}. You can read it before it goes. It holds your rating, your note, a reply address if you give one, the app version and your device model and system version. It never includes your shifts or earnings, and nothing is sent until you send the email yourself.`,
        "Reading a pay stub. In the web copy, a photo or PDF of a pay stub is read on your device. The first time, your browser downloads the reader’s files from the same site the app comes from. The photo or PDF itself is not uploaded.",
      ],
    },
    {
      heading: "The web copy’s host",
      body: [
        "The web copy is served by GitHub Pages. When your browser loads the app, GitHub’s servers see your IP address and basic details about your browser, as any web host does, and GitHub may keep them in its security logs. GitHub’s own privacy statement covers how it handles them.",
        "Apron Pocket sets no cookies.",
      ],
    },
    {
      heading: "The app stores",
      body: [
        "If you install Apron Pocket from the App Store or Google Play, the store handles the download under its own privacy policy. The phone apps may now and then show the store’s own rating prompt. That prompt belongs to the store.",
        NO_PURCHASES_LINE,
      ],
    },
    {
      heading: "Deleting your records",
      body: [
        "Settings, then Delete all data, removes every profile, shift, savings goal, pay stub and budget from the device. Deleting the app, or clearing this site’s data in your browser, does the same.",
        "Backup files you saved earlier are not changed by any of this, so delete those yourself.",
      ],
    },
    {
      heading: "Children",
      body: ["Apron Pocket is made for people who work in restaurants and bars. It is not directed at children."],
    },
    {
      heading: "Changes to this policy",
      body: ["If this policy changes, the new version is posted here with a new date."],
    },
    {
      heading: "Contact",
      body: [`Questions about privacy can go to ${CONTACT_EMAIL}.`],
    },
  ],
};

export const SUPPORT_PAGE: LegalPage = {
  file: "support.html",
  title: "Help and support",
  updated: "Apron Pocket, from " + PUBLISHER,
  intro: "Answers to the questions that come up most, and how to reach us.",
  sections: [
    {
      heading: "Get in touch",
      body: [
        `In the app, open Settings and choose Send feedback to send a note or report a bug. You can also write to ${CONTACT_EMAIL}.`,
        "Say what you were doing and what happened. Please leave out pay stubs and backup files. They hold private details, and we do not need them to help.",
      ],
    },
    {
      heading: "Where are my shifts?",
      body: [
        "On the device you typed them into, and nowhere else. There is no account, so there is nothing to sign in to, and no copy we could send you if the phone is lost or the browser’s data is cleared.",
        "That is why a backup matters. It is the only other copy.",
      ],
    },
    {
      heading: "Back up, restore, or move to a new phone",
      body: [
        "In Settings, Save a backup makes one file that holds everything: profiles, roles, shifts, bills, envelopes, goals, pay stubs and settings. The file is not encrypted, so keep it somewhere private.",
        "To move, save a backup on the old device, then open Settings on the new one and choose Restore from backup. A restore replaces what is on that device. Check the counts it shows before you confirm, and keep the old copy until the new one shows your shifts.",
      ],
    },
    {
      heading: "iPhone: Safari and the Home Screen",
      body: [
        "On an iPhone, Apron Pocket in a Safari tab and Apron Pocket added to the Home Screen keep separate records. Use a backup to move records from one to the other.",
      ],
    },
    {
      heading: "Fixing a shift",
      body: ["Open the shift from History to correct or delete it. Totals and the budget follow the change."],
    },
    {
      heading: "What the numbers mean",
      body: [
        "Apron Pocket estimates earnings before withholding from what you enter. It is a personal record. It is not payroll, tax or legal advice, and your pay stub is the final word on what you were paid.",
        "If a number looks wrong, check the shift’s hours, wage and tip-out first. If it still looks wrong, write to us with the figures you typed.",
      ],
    },
    {
      heading: "Delete everything",
      body: ["Settings, then Delete all data, removes every record from the device. Backup files you saved earlier are not touched."],
    },
    {
      heading: "Privacy",
      body: ["What the app keeps and what leaves your device is set out in the privacy policy."],
    },
  ],
};

export const LEGAL_PAGES: LegalPage[] = [PRIVACY_PAGE, SUPPORT_PAGE];

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Escaped text, with the contact address and the words “privacy policy” made into links. */
function paragraphHtml(text: string, page: LegalPage): string {
  let html = escapeHtml(text);
  const address = escapeHtml(CONTACT_EMAIL);
  html = html.split(address).join(`<a href="mailto:${address}">${address}</a>`);
  if (page.file !== PRIVACY_PAGE.file) html = html.replace("the privacy policy", `<a href="${PRIVACY_PAGE.file}">the privacy policy</a>`);
  return html;
}

/**
 * A browser that last opened the app before these pages existed still runs that build's
 * offline worker, which would keep the first page it is shown as the app's own. Asking for
 * the current worker (public/sw.js) from the page itself ends that before the app is next
 * opened with no signal. A browser that never ran the app has no worker, and gets none.
 */
const REFRESH_WORKER = `<script>
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistration().then(function (found) {
          if (found) return found.update();
        }).catch(function () {});
      }
    </script>`;

/**
 * The whole plain page. No outside file and no cookie, and the words need no script, so it
 * opens anywhere and a store's checker reads it as it is.
 */
export function legalPageHtml(page: LegalPage): string {
  const other = page.file === PRIVACY_PAGE.file ? SUPPORT_PAGE : PRIVACY_PAGE;
  const sections = page.sections
    .map((section) => {
      const paragraphs = section.body.map((text) => `      <p>${paragraphHtml(text, page)}</p>`).join("\n");
      return `    <section>\n      <h2>${escapeHtml(section.heading)}</h2>\n${paragraphs}\n    </section>`;
    })
    .join("\n");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>${escapeHtml(page.title)} · Apron Pocket</title>
    <meta name="description" content="${escapeHtml(page.intro)}" />
    <link rel="icon" type="image/png" sizes="48x48" href="favicon.png" />
    <meta name="theme-color" content="#0E0E0E" />
    <style>
      /* The app's two "system" palettes: cream for light, dark olive for dark. */
      :root { color-scheme: light dark; --bg: #f4f1e6; --text: #1c1e17; --muted: #55594c; --line: #d8d3c0; --link: #2f4a22; }
      @media (prefers-color-scheme: dark) {
        :root { --bg: #12140f; --text: #f4f1e6; --muted: #b9b6a8; --line: #33372b; --link: #c5d59a; }
      }
      html { -webkit-text-size-adjust: 100%; }
      body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 18px; line-height: 1.55; }
      main { max-width: 40rem; margin: 0 auto; padding: max(1.5rem, env(safe-area-inset-top)) 1.25rem 3rem; }
      a { color: var(--link); }
      nav a, footer a { display: inline-block; padding: 0.75rem 0; font-weight: 700; }
      h1 { font-size: 1.9rem; line-height: 1.2; margin: 0.5rem 0 0.25rem; }
      h2 { font-size: 1.2rem; margin: 2rem 0 0.5rem; }
      p { margin: 0.6rem 0; }
      .updated { color: var(--muted); margin: 0 0 1.25rem; }
      footer { margin-top: 2.5rem; padding-top: 0.75rem; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 0 1.5rem; }
    </style>
  </head>
  <body>
    <main>
    <nav><a href="./">← Open Apron Pocket</a></nav>
    <h1>${escapeHtml(page.title)}</h1>
    <p class="updated">${escapeHtml(page.updated)}</p>
    <p>${paragraphHtml(page.intro, page)}</p>
${sections}
    <footer>
      <a href="${other.file}">${escapeHtml(other.title)}</a>
      <a href="./">Open Apron Pocket</a>
    </footer>
    </main>
    ${REFRESH_WORKER}
  </body>
</html>
`;
}
