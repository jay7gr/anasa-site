# Anasa website

Seven static pages with a shared header and footer. No build step is needed
to view them: open `site/index.html` from disk. Fonts come from Google Fonts
(Figtree for text, Caprasimo for headlines, Inter only for the Greek ῦ that
Figtree lacks). There are no external scripts. The site is always the cream
theme.

| Page | Content |
|------|---------|
| `index.html` (Home) | "F\*ck the cloud." / "Relationships are private." with the live demo (Casual, To-do, Email), proof strip, three steps, everyday cards, "What you say to your mum / Stays with your mum.", teasers for Privacy and Pricing, closing call to action |
| `how-it-works.html` | iPhone and iPad keyboard, Mac Right ⌘, the four modes (Casual · Email · To-do · Formal; switching mode rewrites the text in place, also on typed text), "Small app. Big ears.": See what it fixed, Changes its mind with you; languages |
| `privacy.html` | Local = safe., Your plan. Nothing else. (what the account holds and what never reaches us), Works on a plane., Never trains on you., "Everyone else needs the cloud." comparison |
| `pricing.html` | 7-day free trial; $1.99 a month, $19.99 a year, $29.99 lifetime (planned prices); what every plan includes; pricing questions |
| `invite.html` | 10% off for your friend, 10% back for you when they pay; three steps; small print |
| `faq.html` | Every question, grouped: Privacy, Using it, Plans, Invites |
| `download.html` | "Say it. Keep it." with the App Store badge and the Mac download button, then what happens after you download |

## Files

- `assets/site.css`: every style, shared by all pages.
- `assets/site.js`: header hairline and phone menu, fade-ins, the brand
  waves (`<canvas data-wave>`), the Home demo (`#demo`) and the mode switcher
  (`#modes`). Each part runs only when its elements are on the page.
- Each page keeps its own `<title>`, description, Open Graph tags, one `<h1>`
  and content.

## Shared parts: `Scripts/design/build-site.py`

The head links, header, footer, closing call to action and download badges
are generated into every page between marker comments
(`<!--site:header-->` … `<!--/site:header-->` and so on). Never edit inside
a marker pair; change the script and run it:

```bash
python3 Scripts/design/build-site.py           # write the shared parts
python3 Scripts/design/build-site.py --check   # fail if stale or a rule is broken
```

`--check` also fails when a page has no or two `<h1>`, a missing title,
description or Open Graph tag, a broken link or `#anchor`, a script other
than `assets/site.js`, `aria-current` on the wrong link, the footer line
"Anasa (ah-NAH-sah). © 2026" missing, the word "breath"
anywhere, the old "New" pill above the headline, Anasa in a display
heading (Caprasimo has no ῦ) or in an upper-case kicker, or when any founder
statement is missing: F\*ck the cloud. · Relationships are private. · What
you say to your mum / Stays with your mum. · Local = safe. · Works on a
plane. · Never trains on you · Small app. Big ears. · See what it fixed ·
Changes its mind with you · Say it. Keep it. · Everyone else needs the cloud.

To add a page: create it with the same markers as the others, add it to
`NAV` or `PAGES` in the script, then run both scripts.

## Drawings

The 16 brand drawings (`design/illustrations/`) are pasted in as inline SVG
between `<!--ill:name|alt text-->` and `<!--/ill-->` markers, on any page.
Leave the alt text empty (`<!--ill:name|-->`) when the drawing only repeats
the text beside it. After changing a drawing or adding a marker:

```bash
python3 Scripts/design/inline-site-illustrations.py           # every page
python3 Scripts/design/inline-site-illustrations.py --check   # fail if stale
```

## Download badges

The App Store badge (black, 120 × 40, the Apple logo, "Download on the /
App Store") and the matching black "Download for / Mac" button are drawn as
inline SVG by `build-site.py`. The Mac app is a direct download, not the Mac
App Store. Both links are placeholders (`data-placeholder="app-store"`,
`data-placeholder="mac-download"`, pointing at `download.html#iphone` and
`#mac`), each shown with "Links go live at launch."

## Checks

```bash
python3 Scripts/design/build-site.py --check
python3 Scripts/design/inline-site-illustrations.py --check
node Scripts/design/screenshot-site.js [out-dir]
```

The screenshot script loads every page at 1440, 390 and 375 px with reduced
motion, saves full-page PNGs, and fails if a page scrolls sideways, logs an
error, or has text below WCAG AA contrast against what is behind it. At
390 px it also opens the phone menu (all six pages shown, Esc closes it) and
saves a shot of it. `PAGES=faq,pricing` limits a run. `screenshots/*.jpg`
are reduced copies kept for review.

Accessibility: one `<h1>` per page, `aria-current="page"` in the header and
footer, a skip link, visible focus rings, text at AA contrast, alt text on
every drawing that adds meaning, the Home demo can be paused and stays still
with reduced motion, and the phone menu is a real button with
`aria-expanded` that closes on Esc.

## Claims to verify before launch

Every line below is a statement on the site that must be checked, and the
page changed if it is not true on launch day.

### Product

- Speech-to-text and clean-up run entirely on the device on iPhone, iPad and
  Mac; no audio or text is uploaded, stored by us or used for training.
- "0 bytes of your voice leave your device" (no analytics or crash report
  carries audio or text).
- Works fully offline after the one-time voice download, including in
  airplane mode; the plan check needs a connection only now and then.
- An account is required and holds only: email, sign-in method, plan and
  purchases. Nothing said, written or corrected reaches us. Sign in with
  Apple or email (Download page).
- Fillers ("um", "uh") are removed and corrections ("six, no, seven") are
  resolved; History shows what was removed, struck through, on the device.
- Lists, emails, numbers and times come out formatted (demo examples).
- Four modes, Casual · Email · To-do · Formal: choosing a mode straight after
  dictating rewrites the same text in place without dictating again, and
  the modes also rewrite typed text in the field (How it works, FAQ,
  Pricing). Check the mode names match the app on launch day.
- Follows the language you speak; English first, then German, French,
  Italian, Spanish and Greek work as well; Portuguese, Dutch and more.
- iPhone keyboard: switch to the Anasa keyboard, tap the wave and talk, tap
  again to finish (How it works). Check against the shipped gesture.
- Mac: hold Right ⌘, speak, let go; text lands at the cursor in the app you
  were using. The Mac app is a direct download (not the Mac App Store).
- iOS keyboard needs Full Access only to receive text from the Anasa app
  on the same device; nothing goes online.
- One plan covers iPhone, iPad and Mac. No word limit.

### Plans and invites

- 7-day free trial, one per email; what happens at the end of the trial
  (choose a plan to keep dictating; card needed or not).
- Planned prices: $1.99 a month, $19.99 a year, $29.99 once (lifetime);
  "Your local price is shown before you pay"; "save 16%" = 19.99 vs
  12 × 1.99 = 23.88.
- Monthly and yearly can be stopped at any time and keep working to the end
  of the paid period.
- Invite friends: the friend gets 10% off the plan they choose when they
  join through the link; the inviter gets 10% back after the friend pays
  (not during the trial); on Lifetime the 10% back is a refund. What "back"
  means on monthly and yearly (credit or refund) is still open. The small
  print says "Planned offer. The full terms are published at launch."

### Comparison table (as of 2026, check each competitor's current site)

- Cloud dictation apps (Wispr Flow, Willow, Aqua Voice) send audio to their
  servers for transcription and need an account.
- They do not work without a connection.
- Their paid plans cost about $12–15 a month.
- Built-in dictation: on-device or server depends on device, language and
  settings; no filler or correction clean-up; one language at a time.

### Links and badges

- App Store and Mac download links are placeholders (`download.html#iphone`,
  `download.html#mac`).
- The App Store badge here is a stand-in drawn to Apple's proportions.
  Before launch, replace it with Apple's official "Download on the App
  Store" badge artwork, unmodified, as Apple's marketing guidelines require.
- Check Apple's trademark guidelines before shipping the Apple logo on the
  self-made "Download for Mac" button; if it is not allowed, drop the logo
  and keep the black button.
- Privacy policy, Terms and Support pages do not exist yet.
