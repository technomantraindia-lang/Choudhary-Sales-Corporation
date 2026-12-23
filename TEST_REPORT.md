# Test report

## Latest run: 23 December 2026, evening

This part describes the website as it is now. Everything under "Earlier run" below is the history of 21 December, before the redesign; where the two differ, this part counts.

Machine: Windows 10, Node 24.15.0, Chromium (Playwright), production build, test database.

| Check | Result |
| --- | --- |
| Browser tests | **82 passed, 0 failed**, all on the final build. |
| Unit tests, typecheck, lint, build | 13 passed; no errors, no warnings |
| Every button | `05-layout.spec.ts` clicks each visible control on Home, About, Products, Industries, a product page, Blogs and Contact at 390 and 1280 pixels. A click that does not land, a console error or a failed request fails the test. It does not judge what each button does; filters, search, quick view, calculator, menu, forms and the quote popup have their own tests. |
| "Get a quote" popup | `09-quote-popup.spec.ts` (12 tests). On a computer with a real graphics card it ran at about 75 frames a second, with one slower frame (40 ms) at the start. |
| Scroll effects | `08-scroll.spec.ts` scrolls through 9 pages at 390 and 1280 pixels and fails if anything stays hidden. It also checks that every page opened from the menu starts at the top without a script error, and that Back works. With reduced motion on, all content shows without animation. |
| Industries section (3D) | Looked at by eye at 1366 pixels with a real graphics card: all four industries appear in order and no script error was raised. Where 3D is not available, normal cards are shown. |
| Home page film | `07-hero-video.spec.ts` (5 tests): the HD file plays at 1280 pixels, the 4K file at 2560; an uploaded video replaces it; with reduced motion it does not start. The Pause/Play button was removed at the owner's request. |
| HTML version (`html-export/`) | 52 pages opened from the folder without a server: no errors, no broken pictures, 3589 links and files checked and none missing. Menu, filter, search, quick view, calculator, contact form and quote popup tried. It shows the industries as normal cards, not in 3D. |
| `npm audit --omit=dev` | 5 moderate, 0 high, 0 critical. The moderate ones are an old `esbuild` inside `drizzle-kit`; there is no fix yet and this project does not run the affected part. |

### Lighthouse 13.9.1, mobile, local server

| Page | Performance (each run) | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Home | 85, 86 | 100 | 100 | 100 |
| Products | 87, 97, 88 | 100 | 100 | 100 |
| Aluminium Plate | 96 | 100 | 100 | 100 |
| About | 92 | 100 | 100 | 100 |
| Contact | 97 | 100 | 100 | 100 |

The performance score moves by up to 10 points from run to run. These scores come from Lighthouse's estimate of a slow phone; with the phone and network really slowed down, an earlier build scored 76 to 82. Reports for the first three pages: `tests/lighthouse/*-2026-12-23.json`.

### Fixed during this round

- Leaving the home page on a computer raised a script error (React `removeChild`).
- After that fix, a new page could open part-way down. It now always starts at the top.

### Not tested

- Docker, restore, HTTPS and the real domain.
- Real email sending. `SMTP_*` and `ENQUIRY_TO` are still empty in `.env`.
- Safari, Firefox and real phones.
- The home page film is 7.8 MB (HD, also on phones) or 19.8 MB (4K, large sharp screens). It loads after the page, and not for visitors with data saver on, but it still uses mobile data.

---

# Earlier run (21 December 2026)

Date of the final run: 21 December 2026. Machine: Windows 10, Node 24.15.0, Chromium (Playwright).

All browser tests run against a **production build** (`npm run build`) on port 3100, with a **fresh test database** (`data/test.db`, migrated and seeded each run), one test admin, and a **local SMTP catcher** on port 2525. The real database is never touched. Everything is started by `tests/support/start.mjs`.

How to repeat: `npm run build`, then `npm run test:unit`, then `npm test`.

## Result per acceptance check

| # | Check | Result | How it was verified |
| --- | --- | --- | --- |
| 1 | Build, typecheck and lint with zero errors | **Pass** | `npm run build` (compiled, TypeScript finished), `npm run typecheck` and `npm run lint` all printed no errors and no warnings. |
| 2 | Crawler: no 404/500, no `href="#"`, no broken image | **Pass** | `01-pages.spec.ts` visits every link found from the home page and the sitemap (more than 100 pages: all products, all grade pages, blog drafts, static pages). It checks status, every `href`, and every loaded image. Also checks that unknown addresses give the branded 404 page. |
| 3 | Click every button, tab, chip, arrow, thumbnail at 390 and 1280: no console errors | **Pass, with a limit** | `05-layout.spec.ts` clicks every visible button on Home, About, Products, a product page, Blogs and Contact at both widths and fails on any console error, page error or HTTP 4xx/5xx. "Visibly does its job" was **not** asserted for every button by the automated test. It was checked by hand through screenshots for hero, metal tabs, filters, quick view, gallery, grade pills and calculator, and by dedicated tests for filters, quick view, grade pills, hero and mobile menu. Links are covered by the crawler. |
| 4 | No horizontal scroll at 360, 390, 768, 1280, 1920 | **Pass** | `05-layout.spec.ts`: 11 pages (Home, About, Products, two product pages, Blogs, an article, Contact, Privacy, 404) at each of the five widths, after scrolling the full page. |
| 5 | `/products` shows 44, Stainless Steel 15, search `6101` shows 1 (Aluminium Flat Bar) | **Pass** | `01-pages.spec.ts` "products page counts and search". Also tests the empty state and "Clear filters". |
| 6 | All 44 product pages return 200 | **Pass** | `01-pages.spec.ts` reads the sitemap, finds exactly 44 product pages, requests each one, and checks for a heading. An unknown grade or product returns 404. |
| 7 | Calculator values (density 2.70, 1 piece) | **Pass** | `02-calculator.spec.ts` in the browser: plate 25×1250×2500 = 210.9 kg, round D50×3000 = 15.9, square 60×3000 = 29.2, hex AF50×3000 = 17.5, tube OD50 wall 5 L3000 = 5.7. The same formulas are tested in `tests/unit/calc.test.ts`. Note: density 2.70 is the density of grade 6061, so these tests open the 6061 page of each product. Other grades use their own density (for example 6063 = 2.69). |
| 8 | Valid enquiry appears in admin and sends one email; invalid shows field errors; honeypot blocks a bot | **Pass** | `03-enquiry.spec.ts`: the form is filled and sent; the success message shows; the SMTP catcher received exactly one email to `ENQUIRY_TO`, with the visitor as reply-to and the visitor's text HTML-escaped; `04-admin.spec.ts` finds the enquiry in the admin list and in the CSV download. An empty or wrong form shows field errors and sends no mail. A filled hidden field sends no mail and saves nothing. The server also rejects forged form tokens and invalid data. |
| 9 | Editing a product in admin changes the public page | **Pass** | `04-admin.spec.ts` logs in to `/admin`, edits the Aluminium Plate description, saves, and then finds the new text on `/products/aluminium/plate`. |
| 10 | Keyboard only: mobile menu, quick view, send the form | **Pass** | `06-keyboard-motion.spec.ts`: opens the menu with Enter, focus goes in and stays trapped, Esc closes it and focus returns to the Menu button; quick view opens with Enter, focus is trapped, Esc closes and focus returns to the card button; the form is completed and sent with Tab and Enter only. Also: skip link, one `h1` and labelled fields on five pages. |
| 11 | Reduced motion: no autoplay or animation, all content visible | **Pass** | `06-keyboard-motion.spec.ts` with reduced motion on: the hero stays on the same slide for 6.5 s, no CSS animation is running, and counters show their final numbers. A second test shows the hero does advance and pauses on hover when motion is normal. |
| 12 | Lighthouse mobile: A11y, BP, SEO 90+, Performance 85+ | **Pass** | Lighthouse (default mobile settings, production build, local server): Home 97 / 100 / 100 / 100 (Performance / Accessibility / Best Practices / SEO); Products 94 / 100 / 100 / 100; Product page (`/products/aluminium/plate`) 88 / 100 / 100 / 100. These runs are without a hero video; a large video file will lower the home page speed score, so keep it under 20 MB. Scores move a few points from run to run. The raw reports are in `tests/lighthouse/`. Note: on a real server with a real network, speeds differ. |
| 13 | Compare each page with `design/screenshots/` at 1280 px | **Done by eye, not automated** | Home, About, Products, Product detail, Blogs and Contact were compared with the design screenshots. Fixed: hero intro animation, active menu underline, contact column widths and shadows, footer logo size, blog featured article. Remaining known differences are on purpose: the map is a real map instead of a grey box, "Business days and hours" is hidden because the hours are unknown, blog pages show only published articles (all seven are drafts), the home page hides the Blog section while there are none. Pixel-level matching was not measured. |

Totals of the final run: **40 browser tests passed, 0 failed** and **13 unit tests passed, 0 failed**. (In the full run the crawler first hit its time limit because it now visits 136 pages; its limit was raised and it passed on its own re-run, 2.4 minutes. The other 39 passed in the full run.)

## Hero video banner (added later)

*(History: the Pause/Play button mentioned here was removed on 23 December.)*

`07-hero-video.spec.ts` (6 tests, all pass): no video element when none is set; a video uploaded through the admin API plays on the home page, is muted, and the file is served with range support; the Pause/Play button works with the keyboard; with reduced motion the video does not start by itself; no horizontal scroll or console errors at 390 and 1280 px; clearing the field brings back the plain hero. The test video was recorded by the browser during the test. **No real video was supplied, so none is shown on the live home page yet.** Real footage in your format (MP4/WebM, 1920 x 1080, under 20 MB) was not tested, and the picture quality of your own video was not judged.

## Picture sharpness

The product photos from the design pack are 330 to 840 pixels wide (crops of a printed brochure). They look soft on large screens and **this was not fixed**, because sharper detail does not exist in those files and no new product photos were available. What changed: the website now asks for the highest picture quality setting (90), and the logo was replaced with the 1320-pixel logo file you provided. Real photos need to be uploaded (see README section 5).

## Other things checked

- `npm run seed` run twice: second run created nothing new (44 products, 5 categories, 17 grades, 7 blog drafts stay the same).
- `scripts/backup.mjs` run: made a database copy (44 products inside, opened and counted) and a media archive.
- `npm audit --omit=dev`: 5 moderate findings remain, 0 high or critical. The two high findings in `happy-dom` (used by Payload's rich text package) were removed by an `overrides` entry that installs the fixed `happy-dom` 21.0.4. The rich text pages still render and the tests pass. The 5 moderate findings come from an old `esbuild` inside `drizzle-kit` (used by Payload's SQLite package). The advisory is about the esbuild **development server**, which this project never runs. No fix exists yet; it is listed here as required.
- Security headers are set on all pages. `/api/enquiries` (read and create) is refused for the public.

## Not done or not tested

- **Docker was not tested.** Docker is not installed on the machine used to build this. `Dockerfile`, `docker-compose.yml`, `deploy/Caddyfile`, `deploy/backup-daily.sh` and `deploy/restore.sh` were written carefully but never run. Please test them on the server and tell us about any problem. `scripts/backup.mjs` itself was run locally and works.
- **Restore** was not run (it needs Docker).
- **Real email sending** was tested only against a local catcher, not a real SMTP provider. Fill the `SMTP_*` settings and send one test enquiry after you go live.
- **HTTPS and domain** were not tested (no domain yet).
- **Node version:** the machine has Node 24.15.0, but Payload asks for 24.22.3 or newer. It ran fine, with an npm warning. Use a newer Node on the server (the Docker image uses the latest Node 24).
- **Other browsers** (Safari, Firefox) and real phones were not tested. Only Chromium.
- **Blog articles are drafts.** They were tested using `SHOW_DRAFTS=true` on the test server only.
- **Admin screens** were tested only for login, the enquiry list, the CSV link, and product editing. Other admin screens (media upload, creating a product, users) were not exercised by tests.
- **Scroll animations** use a newer CSS feature (`animation-timeline: view()`). Browsers that do not support it show the content without the animation.
- Lighthouse was not run on the Contact, About or Blogs pages.

## Home hero redesign (latest)

The home hero now matches the banner the owner supplied: headline and two buttons on the left, metal stock on the right. The product carousel and the three counters were removed from the hero (the carousel data stays in admin but is no longer shown). The hero text is editable in Site Settings > Home page. The banner picture is `public/brand/hero-metal.jpg`, cropped from the owner's 2048 x 768 file so that the printed text on the left is not included.

Tests re-run after this change: `06-keyboard-motion`, `07-hero-video` and `05-layout` (horizontal scroll and clicks): **20 passed, 0 failed**. The full 40-test suite and the Lighthouse scores were **not re-run** after this change; re-run before launch.
