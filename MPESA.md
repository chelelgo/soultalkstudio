# M-Pesa payments (Safaricom Daraja, Till number)

Tickets are paid with **M-Pesa Express (STK Push)**: the customer gets a prompt on their phone and enters their PIN. A ticket is created and emailed **only after Safaricom confirms the payment**.

How it works:

1. The site sends the chosen tickets to `/api/checkout`. The server works out the price itself, so it cannot be changed from the browser.
2. The server asks Safaricom to send the prompt. The order is saved as `pending`.
3. Safaricom sends the result to `/api/payment-callback`. If it is a success and the amount matches, the order becomes `paid`, the ticket is created, and the attendee and organiser are emailed.
4. The site checks `/api/payment-status` every 3 seconds. If the callback is late, the server asks Safaricom directly.

Free RSVPs skip the payment and create the ticket straight away. Card payments are not available for tickets yet.

## 1. Add the database tables
In Supabase → SQL Editor → New query, paste `supabase/payments.sql` and click **Run**. You should see two new tables: `orders` and `tickets`.

## 2. Practise first in the sandbox (no real money)
1. At developer.safaricom.co.ke, sign in, open **My Apps → Add a new app**, and tick **M-PESA Express**.
2. Copy the app's **Consumer Key** and **Consumer Secret**.
3. Open the **M-PESA Express** page in the API docs and find the sandbox test credentials: shortcode `174379` and the test **passkey**.
4. In Vercel → Settings → Environment Variables, add:

| Name | Sandbox value |
| --- | --- |
| `MPESA_ENV` | `sandbox` |
| `MPESA_CONSUMER_KEY` | your sandbox consumer key |
| `MPESA_CONSUMER_SECRET` | your sandbox consumer secret |
| `MPESA_SHORTCODE` | `174379` |
| `MPESA_PASSKEY` | the sandbox passkey |
| `MPESA_PARTYB` | `174379` |
| `MPESA_CALLBACK_SECRET` | any long random text (40+ letters and numbers). Keep it private |
| `SITE_URL` | your live address, for example `https://soultalk.vercel.app` (no slash at the end) |

5. Redeploy, then open `/api/health`. The `payments` line should say `OK (sandbox keys accepted by Safaricom)`.
6. Buy a ticket on the live site using the test phone number from the Daraja simulator. In the sandbox no prompt appears on a real phone; Safaricom normally sends a test result to your callback address instead.
7. Check Supabase → Table Editor → `orders` (status `paid`) and `tickets`, and your inbox.

## 3. Go Live with your Till
1. In Daraja, click **Go Live** and follow the steps using your Till's **Store (Head Office) number** and Till number. You need the Till's admin login for the verification.
2. Safaricom emails your **production passkey** and gives you production keys.
3. In Vercel, replace the values:

| Name | Production value |
| --- | --- |
| `MPESA_ENV` | `production` |
| `MPESA_CONSUMER_KEY` / `MPESA_CONSUMER_SECRET` | the **production** app's key and secret |
| `MPESA_SHORTCODE` | your **Store (Head Office) number** |
| `MPESA_PARTYB` | your **Till number** |
| `MPESA_PASSKEY` | the production passkey |

Leave `MPESA_TRANSACTION_TYPE` empty. Production uses `CustomerBuyGoodsOnline`, which is the type for Till numbers. If you ever move to a Paybill, set it to `CustomerPayBillOnline`.

4. Redeploy, open `/api/health`, then do one real purchase of the cheapest ticket and check your Till statement.

## Reconciling money
Each paid order stores the M-Pesa receipt number. Compare Supabase → `orders` (status `paid`) with your Till statement. If an amount ever doesn't match what was expected, the order is marked `failed` and an alert email is sent to `ORG_NOTIFY_EMAIL`.

## Things to know
- Event details and prices are also in `api/_lib/catalog.js`. Keep them in step with the events on the site. Edition 03's date is still a placeholder.
- Seats are counted from real tickets in the database (limit in `catalog.js`). The seats-left numbers shown on the website are still sample figures.
- Donations and merchandise checkouts still use the demo payment screen and do not take real money yet.
- Customers who close the window mid-payment still get their ticket by email once Safaricom confirms.
- Never put the consumer secret, passkey or callback secret in the website code. Only in Vercel's settings.
