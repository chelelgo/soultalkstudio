# Soul Talk Studio — Website

Mental health awareness, peer support and live community events in Kenya (`@studiosoultalk`).

A static, no-build website: plain HTML, CSS and JavaScript with Tailwind CSS loaded from its CDN.

## Project structure

```
index.html            Page shell: header, footer, floating WhatsApp button
css/styles.css        Brand styles (black, white and pink) and component classes
js/app.js             All pages, routing, ticketing, checkout, merch cart, forms
api/submit.js         Serverless function: saves form data and sends emails
api/_lib/             Helpers (validation, database, email, email templates)
supabase/schema.sql   Forms table (run once in Supabase)
supabase/payments.sql Orders and tickets tables (run once, after schema.sql)
BACKEND.md            Step-by-step backend setup (database, forms, emails)
MPESA.md              M-Pesa Till setup (sandbox, then Go Live)
.env.example          Settings to add in Vercel
tests/                Automated backend tests
assets/images/        Event photos, blog images and merchandise mockups
assets/brand/         Logos (light and dark versions) and favicon
assets/merch-mockups/ Merchandise mockups with the logo applied
```

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

An internet connection is needed for the Tailwind CDN and Google Fonts.

## Deploy on GitHub Pages

1. Create a repository and push these files to the `main` branch.
2. In **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. Your site will be available at `https://<username>.github.io/<repo>/`.

## How it works

- Navigation uses hash routes (`#home`, `#events`, `#blog`, `#post-0`, `#member`, `#merch`, ...). No server is needed.
- Tickets are still saved only in the visitor's browser (`localStorage`) until real ticketing is built.
- Forms (Contact, Be a Member, Sponsor, Programs and the footer newsletter) are saved in a database and trigger emails. See **BACKEND.md** for the setup.
- Ticket payments use M-Pesa Express (Safaricom Daraja). See **MPESA.md**. Donations, merchandise and card payments are still **simulated**. To accept real payments, connect Safaricom Daraja and Paystack through a backend.

## Things to update

| What | Where |
| --- | --- |
| Edition 03 date and venue | `EV` array in `js/app.js` |
| Photos | `IMG` object in `js/app.js` and files in `assets/images/` |
| TikTok link | the TikTok button in the footer of `index.html` (currently shows "link coming soon") |
| Merchandise and prices | the merch page in `js/app.js` (search for `Trucker Cap`) |
| Phone and WhatsApp | search `254748432360` in `index.html` and `js/app.js` |
| Membership benefits wording | the `member` page in `js/app.js` |
| Privacy, Terms and Cookies text | `legal()` in `js/app.js` (draft wording, review before launch) |

## Brand

Black `#0A0A0A`, white `#FFFFFF`, pink `#EC4899`. Headings use Syne, body text uses Plus Jakarta Sans (Google Fonts).
