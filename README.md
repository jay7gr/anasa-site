# Anása website

Seven static pages with a shared header and footer. No build step is needed
to view them: open `site/index.html` from disk. Design: Paper and Ink
(founder-approved, 21 Dec 2026): an ivory page (#FAF8F4), white cards with a
hairline border (#E7E3DA), ink text (#191817), graphite secondary text
(#5E5A52) and one Aegean blue (#1E4A73) for links and the wave mark; solid ink
buttons, no shadows, gradients or drawings. Headlines use Apple's New York
serif (`ui-serif`), with Newsreader from Google Fonts as the web fallback;
text uses SF Pro, with Inter as the web fallback. There are no external
scripts and no network calls. The site is light by default and never
follows the visitor's system setting: `<meta name="color-scheme"
content="light">` and theme colour #FAF8F4. A Light/Dark pill in the top bar
(founder, 21 Dec 2026; in the open menu below 600 px) sets
`data-theme="dark"` on `<html>` and keeps the choice in localStorage
(`anasa-theme`); a tiny script in `<head>` applies it before the first
paint and sets the theme colour to #141413. The dark palette (the earlier
design's: page #141413, cards #1F1E1D, text #F1EFE9, secondary #B0AEA5,
waves #8DB8E0 / #9CC3E6) lives only under `:root[data-theme="dark"]`.

| Page | Content |
|------|---------|
| `index.html` (Home) | Paper and Ink hero (21 Dec 2026): "Voice keyboard for iPhone, iPad and Mac", "Most AI keyboards send your voice to a server. Anása never does.", "Your keyboard knows everything about you. Ours keeps it to itself.", the sub-line (both in one text style), Get it for iPhone / Get it for Mac (`download.html#iphone` / `#mac`) and "Free for 2,500 words a week. Pro is $19.99 once.", beside the "You said / Anása wrote, in Email mode" card that ends "On this iPhone · offline · nothing uploaded"; then `section#private` (founder, 21 Dec 2026): "Relationships are private." and the mom line (`h2.punch#mom`, naming whoever the tab is for) beside the demo of three private messages (Mom, Doctor, Partner, each with "What that one message gives away", a timeline bar, still with reduced motion), then the flow ("Turn on airplane mode. It still works.": a cloud keyboard's lane with the server outside the phone, Anása's lane with every step on it, and "See who does" to `compare.html`); four facts; three steps; "Made for the things you write most." with the modes switcher (`#modes`: Casual, Email, To-do, Formal); "Pay once. Keep it." (Free and Pro, plus a third tier from the `pf-home-*` blocks while the codes plan is on sale), closing call to action. "Local = safe." left Home on 21 Dec 2026 (the flow says it; How it works keeps it). The title, og:title and twitter:title are the headline itself (`META_LINE`); the descriptions go on from it. "Dictation without the cloud." is retired. The site says "mom", never the British spelling (--check). |
| `how-it-works.html` | iPhone and iPad keyboard, Mac Right ⌘, the four modes (Casual · Email · To-do · Formal, plus Exact; switching mode rewrites the text in place, also on typed text), "Small app. Big ears.": See what it fixed, Changes its mind with you; `#private`: "Local = safe.", "Works on a plane.", "Never trains on you.", "Most others need the cloud." (Side by side: kicker, heading and lead, then "See the full comparison" to `compare.html#cloud`); the 21 languages, each cleaned up by the Anása Model |
| `compare.html` | "How Anása compares.": "Most others need the cloud." (`#cloud`, the short table) and "What you get, next to the rest." (`#full`, the full table), both generated; "Compare" in the menu and footer |
| `privacy.html` | The privacy policy (plain English, effective 21 December 2026: the day its current wording is published; when what it says changes, change both "Effective date" lines on the page and this date together, a test compares them). Linked from the apps (`Brand.privacyURL`, `LegalLinks.privacyPolicy`) and from App Store Connect: keep the URL. `#counts` describes the anonymous daily count; `#referrals` now only says the referral offer has ended (17 Dec 2026). |
| `terms.html` | Terms: using the apps, Apple's standard EULA, free plan, Pro as a one-off App Store purchase tied to the Apple ID (stays unlocked, works offline; apart from a serious breach of the terms, only Apple can take it back), `#stop`: if we stop, the copy keeps working as far as Apple's rules allow, with no obligation to update, support or keep it available and no liability to the extent the law allows, consumer rights unaffected (founder, 18 Dec 2026), no warranty, contact |
| `pricing.html` | "iPhone, iPad and Mac: 2,500 free words a week, then a one-off 19.99 for unlimited on all three." (founder, 18 Dec 2026: the Mac is bundled with the iPhone purchase); one Free and one Pro card, both for iPhone, iPad and Mac; pricing questions. The price's currency symbol is picked in the browser (`[data-price]`, see `site.js`) |
| `faq.html` | Every question, grouped: Privacy, Using it, Plans |
| `download.html` | "Say it. Keep it." with the App Store badge and the Mac download button, then what happens after you download |

The footer on every page links Privacy policy and Terms and shows
support@anasa.si.

## Files

- `assets/site.css`: every style, shared by all pages.
- `assets/site.js`: header hairline and phone menu, fade-ins, the brand
  waves (`<canvas data-wave>`), the Home demo (`#demo`) and the mode switcher
  (`#modes`), and the one-off price in the visitor's currency: every
  `[data-price]` element becomes $19.99, £19.99 or €19.99 (an element that
  also has `data-currency` gets the symbol only). The region comes from the
  time zone, then the region subtag in `navigator.languages`; no network or
  IP lookup. The HTML says $19.99, so the page reads right without
  JavaScript. Each part runs only when its elements are on the page.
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
Anása (ah-NAH-sah), “breath” in Greek. © 2026 missing from any page
(founder, 16 Dec 2026), the word "breath" anywhere except that exact footer
line (breathing and wellness wording included), the old "New" pill above the headline, the old styled name in a
display heading or an upper-case kicker, the name without its accent
("Anasa" as a word in text, titles, meta tags, labels or alt text; the
domain and URLs stay ASCII), when the Paper and Ink design slips (a page
without the Newsreader and Inter fonts, without `color-scheme: light` or
with more than the one #FAF8F4 theme colour in the HTML; a rule that
follows the system's dark setting (`prefers-color-scheme`); dark colours
outside `:root[data-theme="dark"]`; a page without the Light/Dark pill or
the no-flash head script; Caprasimo, Figtree or a cream colour anywhere; an
`<!--ill:...-->` drawing; `site.css` without the ivory, ink and Aegean
tokens, with a second light palette, or with a drop shadow), when the Home headline is not "Most AI keyboards send
your voice to a server. Anása never does." under "Voice keyboard for
iPhone, iPad and Mac", beside the "You said / Anása wrote" card, or when any
founder statement is missing: Relationships are private. · What
you say to your mom stays with your mom. (h2.punch#mom straight after
"Relationships are private." in section#private, above the facts strip,
beside the Mom / Doctor / Partner demo, then the two-lane flow) · Local = safe. · Works on a
plane. · Never trains on you · Small app. Big ears. · See what it fixed ·
Changes its mind with you · Say it. Keep it. · Most others need the cloud.

To add a page: create it with the same markers as the others, add it to
`NAV` or `PAGES` in the script, then run it.

## Drawings

Retired with Paper and Ink (21 Dec 2026): the pages show the product (real
text, the Home demo and the "You said / Anása wrote" card) instead of drawings.
The `<!--ill:...-->` markers were removed with them.

## Download badges and store links

- **App Store badge.** Apple's official "Download on the App Store" badge
  artwork must be used unmodified (Apple's marketing guidelines). It could
  not be fetched from this build environment, so the pages show
  `assets/badges/app-store-badge-PLACEHOLDER.svg`, a dashed box that says
  "App Store badge / placeholder". It is never a drawn copy of Apple's badge.
- **Mac button.** Our own black "Download for / Mac" button, text only, no
  Apple logo. The Mac app is a direct download, not the Mac App Store.
- **Links.** `APP_STORE_URL` and `MAC_DOWNLOAD_URL` in `build-site.py` are
  `None`, so the buttons point at `download.html#iphone` and `#mac`
  (`data-placeholder`). `--check` prints a `WARN` line for each of these
  until it is done.

## Launch TODO (for the lead, before publishing)

1. Download Apple's badge (black, English) from
   https://developer.apple.com/app-store/marketing/guidelines/ (Badges), save
   it unmodified as `site/assets/badges/download-on-the-app-store.svg`, then
   run `python3 Scripts/design/build-site.py`. The script picks it up and
   stops warning; delete the placeholder file.
2. Until a link is live its button says "Coming soon" and is not a link
   (founder, 18 Dec 2026: never a dead store link). The day Apple approves
   v1, set `APP_STORE_URL` in `Scripts/design/build-site.py`. Once a Mac
   release has `Anasa.dmg` in jay7gr/anasa-updates, set `MAC_RELEASED = True`:
   the script writes `site/mac/index.html`, so anasa.si/mac always sends
   people to the newest signed DMG (`releases/latest/download/Anasa.dmg`).
   Run the script and `--check`, then publish to the site repo.
3. Publish `privacy.html` before submitting the app: App Store Connect and
   the paywall link `https://anasa.si/privacy.html`.
   The Shield paragraph (21 Dec 2026) says the Mac app does not read what
   is copied outside an AI chat while Shield holds no values, and that Mac
   versions released before the page's effective date still read it. That
   is true from the Mac build that has `ShieldClipboardReadPolicy`. So:
   publish this wording only once that change is on the branch Mac releases
   are built from (the site is published by hand, apart from the apps), set
   both "Effective date" lines to the day it is published, and never
   release a Mac build without that change after that day.
4. `og:image` is `https://anasa.si/assets/img/og-image.png`; after
   publishing, check a share preview (iMessage, Slack or X).

## Share image and icons

`Scripts/design/build-social-images.py` (Pillow) writes
`assets/img/og-image.png` (1200 × 630, Paper and Ink: ivory ground, the wave
mark in Aegean and the serif wordmark, the Home headline in ink, "anasa.si"
in graphite; the serif is Newsreader, `Scripts/design/fonts`, SIL OFL),
`apple-touch-icon.png` (180 × 180, the app icon: #9CC3E6 waves on a navy
#16324F square) and `favicon-32.png` / `favicon-16.png` (the same colours on
a rounded tile, the mark larger and its stroke heavier so the waves stay
apart at tab size). The inline SVG favicon draws the 16 px tile.

## Checks

```bash
python3 Scripts/design/build-site.py --check
python3 Scripts/design/inline-site-illustrations.py --check
python3 Scripts/design/check-site-links.py
node Scripts/design/screenshot-site.js [out-dir]
```

`check-site-links.py` resolves every `href` and `src` (and `https://anasa.si/`
URLs in meta tags) on every page, anchors included, and lists external links
without fetching them.

The screenshot script loads every page at 1440, 390 and 375 px with reduced
motion, saves full-page PNGs, and fails if a page scrolls sideways, logs an
error, or has text below WCAG AA contrast against what is behind it. At
390 px it also opens the phone menu (the four pages shown, Esc closes it) and
saves a shot of it. `PAGES=faq,pricing` limits a run. Screenshots are not
kept in the repository (the old ones showed the old name).

Accessibility: one `<h1>` per page, `aria-current="page"` in the header and
footer, a skip link, visible focus rings, text at AA contrast, alt text on
every drawing that adds meaning, the Home demo can be paused and stays still
with reduced motion, and the phone menu is a real button with
`aria-expanded` that closes on Esc.

## Claims to verify before launch

Every line below is a statement on the site, checked against the code on
14 December 2026 (copy audit). Re-check on launch day and change the page
if one is no longer true. `build-site.py --check` bans the audit's removed
claims (`BANNED_COPY`): "Better hearing", competitor names outside the comparison blocks,
"stored by us", "Links go live", "Planned prices", "plan check", the old
screenshots and the old name. It also fails unless the modes the site lists
are exactly the app's (`MODES`, read against `DictationMode.swift`), counted
right, and if any page, `site.js`, `site.css` or this file names a retired
mode (`RETIRED_MODES`).

### Product

- Speech-to-text and clean-up run on the device (iPhone, iPad, Mac); no
  audio or text is uploaded, kept by us or used for training. The Mac's
  last-resort Apple Speech pass asks for on-device recognition only
  (`AppleSpeechFallbackPolicy`).
- "0 bytes of your voice leave your device": no analytics or crash SDK in
  the apps; the only usage data is the anonymous daily count
  (`UsageCounts`, `docs/METRICS.md`), on by default with a switch, never
  text or audio; audio files are deleted after delivery (`PendingUtterances`,
  `TempAudioFiles`; Mac failures up to 24 h, `FailedRecordings`).
- Works offline after the one-time model download (Wi-Fi by default).
- No account. Pro is bought and restored with the Apple ID.
- Fillers removed, corrections resolved; History shows what was removed.
- Four modes (`DictationMode`): Casual, Email, To-do, Formal, plus
  Exact (`DictationChoice.exact`). The How it works demo shows all four.
- iPhone keyboard: tap the wave; when the mic is off Anása opens to turn it
  on (`KeyboardAppOpener`), back to the app, talk, tap the tick; with the mic
  on, hold the wave and let go (docs/APP-REVIEW-NOTES.md test steps).
- Mac: hold Right ⌘ (or the key chosen in Settings), speak, let go.
- iOS keyboard needs Full Access so it and the Anása app on the same device can pass dictation requests, text you choose to restyle and the finished text between them, and for haptics; the keyboard never connects to the internet;
  the keyboard makes no network calls.
- Free: 2,500 dictated words a week on each iPhone, iPad and Mac, counted
  on the device, resets Monday 00:00 local (`FreeWordAllowance`). The Mac
  sells nothing: Pro is bought in the iPhone or iPad app and sent to the Mac
  as a `.anasapro` file (`BundledPro`, `MacPlanPolicy.weeklyLimitApplies =
  true`; founder decision, 18 Dec 2026).

### Pricing (founder decisions, 17 and 18 Dec 2026)

- "iPhone, iPad and Mac: 2,500 free words a week, then a one-off 19.99 for
  unlimited on all three." One purchase covers iPhone, iPad and Mac ("The
  Mac version should be bundled with the ios", 18 Dec 2026); a Mac-only
  person stays on the free plan. `--check` fails if a page still says the
  Mac is free (`MAC_FREE_RETIRED`). Pro is one App Store payment: $19.99 in the US,
  £19.99 in the UK, €19.99 in the eurozone. No subscription, no referral
  offer, no Lifetime tier, no trial, no account, no web checkout.
- The symbol is chosen in the browser (`site.js`, `[data-price]`): £ for UK
  visitors, € for eurozone visitors, $ otherwise.
- Every page shows ONE price, in the visitor's currency (founder, 18 Dec
  2026): no page lists the three currencies. Every price in the copy sits in
  `[data-price]` (the HTML says $19.99); metadata says $19.99 only.
  `--check` fails on a bare price or a currency list.
- The pricing page (18 Dec 2026): plan cards (Free, Pro once; both iPhone, iPad and Mac), the
  full feature table, then the Side by side section ("What you get, next to
  the rest.") linking to `compare.html#full`.
- The compare page (21 Dec 2026, "Compare" in the menu after How it works):
  "How Anása compares.", then "Most others need the cloud." with the
  short table (`<!--site:compare-private-->`) and "What you get, next to the
  rest." with the full one (`<!--site:compare-->`), generated by
  `build-site.py`; the tables are on no other page. It is about the iPhone
  and iPad keyboard: the Apple column is "Built-in iPhone keyboard", and no
  row or cell names another platform. The row "What it costs over 2 years"
  waits for verified prices (`COST_ROW`, a marked TODO in `build-site.py`;
  `--check` warns until it is set). It compares Anása with groups of
  apps (cloud, other on-device, built-in), and each group names the apps it
  stands for (founder, 18 Dec 2026: "names the cloud apps and the non-cloud
  apps in the comparison"): in the column header and, linked to each app's
  own site, in the note. The same data fills the FAQ answer on the FAQ and pricing
  pages (`<!--site:compare-names-->`). A company name anywhere else fails
  `--check`.
- `build-site.py --check` fails on any other price, on subscription or
  referral pricing ("a month", "yearly", "Lifetime", "Invite a friend"),
  on trial / account / "planned" wording, if the invite page comes back,
  if site.js makes a network call, and on the headline in the metadata.

### Comparison tables (pricing, How it works, FAQ)

- Groups, each naming its apps (`COMPARE_GROUPS` in `build-site.py`;
  research with sources, 18 Dec 2026). An app is named in a group only if
  every cell of that column is true for it.
- Cloud dictation apps (Wispr Flow, Willow, Aqua Voice, Typeless): audio goes
  to a server by default. Willow has an optional offline mode on Mac and
  iPhone and Aqua Voice says offline varies, hence "On their servers, by
  default" and "Mostly not" offline. Account "Usually"; removes um "Yes, on their servers" (all four do).
- Other on-device keyboards (Superwhisper, VoiceInk; research 21 Dec 2026):
  both have iPhone keyboards (Superwhisper on iPhone only) and also offer
  cloud models, hence "Yes (Superwhisper: iPhone only)" for the keyboard
  and "some offer cloud models too"; clean-up "Not documented for the
  keyboard". MacWhisper is left out: its iPhone app has no keyboard.
- Built-in dictation (Apple Dictation): on-device or Apple's servers depends
  on device, language and settings; "Not documented by Apple" for filler
  clean-up.
- "What it costs over 2 years" and "Free plan" follow "Price" (COST_ROW,
  FREE_ROW): US App Store yearly plans in USD, checked 21 Dec 2026. Only
  Anása's price is in `[data-price]`; other apps' prices are plain text,
  and the note's sources line sits in `<span data-who="Others">`, which the
  price rules skip like other apps' cells.
- The note keeps "As of December 2026", tells people to check each app's own
  site, and says names and trademarks belong to their owners.

### Privacy policy

Every claim in `privacy.html` maps to code; the list is in the launch
report on branch `claude/site-launch` and in the policy's own wording.
Founder to confirm: the legal entity name and postal address (the policy
names "Anása" and support@anasa.si only), and the governing law for the
Terms.
