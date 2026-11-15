# Backend setup (forms, database and emails)

Every form on the site (Contact, Be a Member, Sponsor, Programs, footer newsletter) posts to `/api/submit`.
That function:

1. checks and cleans the data,
2. saves it in your Supabase database (table `submissions`),
3. emails the organisation (`ORG_NOTIFY_EMAIL`) with the details, and
4. emails the person a confirmation.

If the database is down but email works (or the other way round), the visitor still sees success and the submission is not lost.

## 1. Create the database (Supabase)

1. Sign up at supabase.com and click **New project**. Pick a name, a strong database password (save it) and the region closest to your users.
2. When the project is ready, open **SQL Editor → New query**, paste everything from `supabase/schema.sql`, and click **Run**.
3. Open **Project Settings → API** and copy two values:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - **Secret key** (`service_role` on older projects). **Never put it in the website code or share it.**

## 2. Set up email sending (Gmail, for now)

1. Sign in to the Google account you want to send from (`edwinkipsang6@gmail.com`).
2. Go to **Google Account → Security** and turn on **2-Step Verification**.
3. Search for **App passwords**, create one named "Soul Talk website", and copy the 16-character code.

Emails to new people sent from a personal Gmail can land in spam, and Gmail limits sending to about 500 emails a day. When you have your own domain (for example `hello@soultalkstudio.com`), switch to Resend by adding `RESEND_API_KEY` and `MAIL_FROM` (no code changes).

## 3. Add the settings in Vercel

In Vercel open your project → **Settings → Environment Variables** and add (see `.env.example`):

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | your Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | your secret key |
| `ORG_NOTIFY_EMAIL` | `edwinkipsang6@gmail.com` (comma separate to add more people) |
| `GMAIL_USER` | `edwinkipsang6@gmail.com` |
| `GMAIL_APP_PASSWORD` | the 16-character app password |

Then go to **Deployments → the latest one → ⋯ → Redeploy** so the settings take effect.

## 4. Test it

1. Open your live site and send the Contact form with your own email address.
2. Check: a success message appears, a new row shows in Supabase (**Table Editor → submissions**), the organisation email arrives at `ORG_NOTIFY_EMAIL`, and you receive the confirmation.
3. Repeat with Be a Member and the footer newsletter.

If something fails, open Vercel → **Logs** (filter by `/api/submit`). The messages say which part failed:

| Log message | Meaning |
| --- | --- |
| `Supabase is not configured` | `SUPABASE_URL` or the secret key is missing; redeploy after adding them |
| `Supabase 401/403` | wrong key, or you pasted the public (anon) key instead of the secret key |
| `Supabase 404` | the `submissions` table doesn't exist; run `supabase/schema.sql` |
| `Email is not configured` | `GMAIL_USER` or `GMAIL_APP_PASSWORD` is missing |
| `Invalid login` | wrong app password, or 2-Step Verification is off |

## Reading your submissions

In Supabase, open **Table Editor → submissions**. Filter by `form_type` (`contact`, `member`, `sponsor`, `program`, `newsletter`). You can change `status` (`new`, `read`, `replied`, `archived`) as you work through them. The table is locked so only your server can read it.

## Run the tests

```bash
npm install
npm test
```

## Privacy

The forms only collect name, email, phone and the answers shown on each form. Each form has a short consent line. Under Kenya's Data Protection Act you should also publish a full privacy policy and register with the Office of the Data Protection Commissioner. The Privacy Policy pop-up text in `js/app.js` is a draft to replace.

## What's next

Admin dashboard, real ticketing with QR codes, payments (Paystack and M-Pesa), merchandise orders and donations.
