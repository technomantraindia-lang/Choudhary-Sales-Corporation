# Choudhary Sales Corporation website

This is the website and admin panel for Choudhary Sales Corporation (CSC), Vadodara.
The public website and the admin panel (`/admin`) are one application.

- Website: Next.js
- Admin panel and database: Payload CMS with a SQLite file
- Enquiry emails: sent by SMTP to the address you set in `ENQUIRY_TO`

You do not need to be a programmer to use the admin panel. Sections 4 to 8 are written for the owner and staff.

---

## 1. Run it on your own computer

You need **Node.js 24.22 or newer** (check with `node -v`). Download it from nodejs.org.

```
npm install --legacy-peer-deps
copy .env.example .env        (on Mac or Linux: cp .env.example .env)
```

Open `.env` in a text editor and fill in the first three lines:

| Name | What to put |
| --- | --- |
| `SITE_URL` | `http://localhost:3000` on your computer. Your real web address (for example `https://www.yourdomain.com`) on the server. |
| `DATABASE_URI` | `file:./data/csc.db` |
| `PAYLOAD_SECRET` | A long random text. Make one with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Keep it secret. Never share it. |

The email settings (`SMTP_*`, `ENQUIRY_TO`) can stay empty while you are only trying the site.
Enquiries are still saved in the admin panel, but no email is sent.

Now create the database and fill it with the 44 products, categories, grades and draft blog posts:

```
npm run migrate
npm run seed
npm run dev
```

Open http://localhost:3000 for the website and http://localhost:3000/admin for the admin panel.
`npm run seed` is safe to run again. It never overwrites things you changed in the admin panel.

Useful commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site for development |
| `npm run build` then `npm start` | Runs the fast production version |
| `npm run lint` and `npm run typecheck` | Check the code for mistakes |
| `npm run test:unit` | Quick tests (calculator, search, form rules) |
| `npm run export:html` | Writes the plain HTML version into `html-export` (see section 10) |
| `npm run build` then `npm test` | Full browser tests (see `TEST_REPORT.md`) |

---

## 2. Put it on a server (VPS)

You need a Linux server (Ubuntu is fine) with Docker installed, and a domain name.

1. Copy this whole folder to the server, for example to `/opt/csc`.
2. In that folder, copy `.env.example` to `.env` and fill in **all** values:
   - `SITE_URL` = your real address, with `https://` (example `https://www.example.com`)
   - `PAYLOAD_SECRET` = a new long random text (see section 1)
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` = the details of your email provider
   - `SMTP_FROM` = the "from" address, for example `website@example.com`
   - `ENQUIRY_TO` = the email address that should receive enquiries
   - Leave `SHOW_DRAFTS` empty. (`true` shows unpublished blog drafts to everyone. Use it on a test server only.)
   - `DATABASE_URI` is set for you by `docker-compose.yml`.
3. Start it:

   ```
   docker compose up -d --build
   docker compose exec app npm run seed
   ```

   The first command builds and starts the website. The second one adds the starting content. Run the second one **only once**.

The database, uploaded pictures and backups are kept in Docker volumes and in the `backups` folder, so they survive updates and restarts.

**To update the site later:** copy the new files over the old ones, then run `docker compose up -d --build`.

---

## 3. Connect your domain and HTTPS (SSL)

1. At your domain provider, create an **A record** for `example.com` and for `www` that points to your server's IP address. Wait until it works (can take up to a few hours).
2. Open `deploy/Caddyfile` and replace `example.com` with your real domain.
3. Run `docker compose up -d`.

The Caddy program in `docker-compose.yml` gets a free HTTPS certificate by itself and renews it. Ports 80 and 443 must be open on the server's firewall.

---

## 4. Create the first admin

1. Go to `https://your-domain/admin`.
2. The first time, you see **Create first user**. Enter your email and a strong password (12 or more characters).
3. After that, this page is only the login page. There is **no** default password.
4. To add more staff: Admin panel > **Users** > Create New.

Keep the first admin password safe. If someone else only needs to read enquiries, give them their own user.

---

## 5. Add or change a product

1. Admin panel > **Products**.
2. To change one: click it, edit, press **Save**. The website updates immediately.
3. To add one: **Create New**. Fill in **Name**, **Category**, **Description**. Add pictures (upload them first in **Media**, with a short description for each; use large, sharp pictures). Add the grades, sizes and applications you can truly supply.
4. For the weight calculator, fill the **Calculator** group (shape and the size ranges). Leave it empty if the product should not have a calculator.
5. **Published**: untick it to hide a product from the website without deleting it.

Grades (6061, 304 and so on) are in **Grades**. Each product links to the grades it is available in.
The company details (phones, address, email, hours, founder, home page text, industries) are in **Site Settings**.

### Replace product photos with sharp ones

The photos that came with the design are small crops from a printed brochure (about 700 pixels wide), so they look soft on big screens. A website cannot add detail that is not in the picture. The fix is better photos:

1. Take or get new photos of each product: bright light, plain background, as large as possible. **At least 1600 pixels wide** (2400 is better), JPG or WebP. Most phones already give this.
2. Admin panel > **Media** > Create New > choose the file, write a short description (for example "Aluminium round bars, stacked"). Do this for every picture.
3. Admin panel > **Products** > open the product > **Images** > add a row, choose the picture from Media, write the alt text. The first picture is the main one. You can add several pictures per product; visitors can switch between them.
4. Press **Save**. The website shows the new picture straight away.

### Add a video banner on the home page

1. Prepare a video: MP4 (H.264) or WebM, landscape **1920 x 1080**, 10 to 20 seconds, no sound needed, **under 20 MB**. It plays on a loop.
2. Admin panel > **Media** > Create New > choose the video file and write a short description.
3. (Recommended) Also upload one still picture, the first frame of the video, to Media.
4. Admin panel > **Site Settings** > **Home page** tab > **Hero video** > choose the video. Under **Hero video poster** choose the still picture. Press **Save**.
5. To remove the video, clear the **Hero video** field and save. The home page goes back to the built-in video (`public/brand/hero-products-hd.mp4`, or `hero-products-4k.mp4` on large, sharp screens).

The video is muted, does not start for visitors who asked their device for reduced motion or data saving (they see the still picture), and pauses when the browser tab is hidden.

---

## 6. Write and publish a blog article

1. Admin panel > **Blog Posts**. Seven draft articles are already there. Please read and correct them before you publish.
2. Open one, edit the text, choose a picture, and change **Status** to **Published**. Press **Save**.
3. Published articles appear on the **Blogs** page and in the Blog section of the home page. Until one is published, the Blogs page says articles are on their way.

---

## 7. Read your enquiries

1. Admin panel > **Enquiries**. Every form submission is saved here, even if the email fails.
2. Change **Status** (New, Contacted, Quoted, Closed) and write private **Notes**.
3. Above the list, **Download all enquiries as CSV** gives a file you can open in Excel.
4. The email you receive has the visitor's email as "reply to", so you can answer directly. The visitor's mobile number is always in the email.

---

## 8. Back up and restore

**Back up** (the database and all uploaded pictures):

```
docker compose exec -T app node scripts/backup.mjs
```

This creates two files in the `backups` folder: `csc-DATE.db` and `media-DATE.tgz`. Backups older than 14 days are deleted automatically.

**Do it every day** with the server's scheduler. Run `crontab -e` and add this line (change `/opt/csc` if you used another folder):

```
30 2 * * * /opt/csc/deploy/backup-daily.sh >> /opt/csc/backups/backup.log 2>&1
```

Also copy the `backups` folder to another place now and then (another computer or cloud drive). A backup on the same server is lost if the server is lost.

**Restore** (this replaces the current content):

```
deploy/restore.sh backups/csc-DATE.db backups/media-DATE.tgz
```

Use the real file names from the `backups` folder. The script stops the site, puts the files back and starts it again.

---

## 9. Things to know

- **Node version:** the project asks for Node 24.22 or newer. Older versions print a warning.
- **Pictures:** product photos come from the brochures and are small. Replace them with high quality pictures in **Media** when you have them.
- **Spam protection:** the form has a hidden trap field, a minimum fill time and a limit of 8 enquiries per 10 minutes from one internet connection (`RATE_LIMIT_MAX` changes it).
- **Analytics:** paste a Google Analytics ID in **Site Settings** only if you want it. It is off by default.
- Open questions for the owner are in `QUESTIONS.md`. How the site was tested is in `TEST_REPORT.md`.

---

## 10. The plain HTML version

The folder `html-export` holds the whole website as simple files: every page, every product and all pictures.
Double-click `index.html` to open it. To put it online, upload **everything inside** the folder to any web hosting.

It looks and moves like the real website, with four differences:

- There is no admin panel. To change something, change it in the real website and run `npm run export:html` again.
- The enquiry forms have no server behind them. They open WhatsApp with the details filled in, and the visitor presses Send. Nothing is saved or emailed.
- Only published blog articles are included.
- Opened by double-click, the industries section on the home page shows four cards. On web hosting it plays the 3D animation.

For web hosting, set the web address first so that shared links are right: `EXPORT_URL=https://www.example.com npm run export:html`.

Do not edit the files in `html-export` by hand: the next export replaces them.

---

## 11. Scroll animation

The motion is in `src/components/scrollEffects.ts`. The list at the top of that file explains each effect. You switch one on by adding its name to an element, for example `data-cards` on a grid or `data-parallax="12"` on a picture. Visitors who asked their device for reduced motion see the page without any animation.
