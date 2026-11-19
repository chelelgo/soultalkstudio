# How to edit the website (words, prices, images, colours)

You don't need to be a developer. Every change is: **find the text → change it → Commit changes**. Vercel then updates the live site by itself within a minute.

## Easiest way to edit: GitHub's built-in editor
1. Open your repository on GitHub.
2. **Press the full stop key ( . )** on your keyboard. This opens a full editor in your browser (github.dev).
3. Press **Ctrl + Shift + F** (Cmd + Shift + F on Mac) to **search every file** for the words you want to change. Click a result, edit it, and the change is saved as you type.
4. Open the **Source Control** icon on the left (the branch icon), type a short message, and click **Commit & Push**.

On a phone, open a file on github.com, tap the pencil icon, use your browser's "Find in page", edit, and tap **Commit changes**.

## What lives where

| File | What it controls |
| --- | --- |
| `index.html` | The top bar shell, the **footer** (all its text and links), the floating WhatsApp button |
| `js/app.js` | **All the pages and their words**, products, events, blog articles, menus |
| `css/styles.css` | Colours, fonts, spacing and button styles |
| `assets/images/` | The photos (events, blog, merchandise) |
| `assets/brand/` | The logos |
| `api/_lib/catalog.js` | **Prices the server charges**: tickets, merchandise, donation limits |

## Finding things in `js/app.js`
Search (Ctrl + F) for the name in the left column.

| You want to change | Search for |
| --- | --- |
| Top menu names | `const NAV` |
| Home page words (headline, stats, voices) | `home:` |
| "Be a Member" page and its perks | `member:` |
| Home page "About us" block | `function homeAbout` |
| Home page "Get involved" block | `function homeInvolved` |
| Home page "Buy merchandise" block (names and prices shown on the home page) | `function homeMerch` |
| About Us words | `about:` |
| Events: titles, dates, venues, descriptions | `const EV` |
| Event activity list (Games, Karaoke...) | `const ACT` |
| Programs page | `programs:` and `const PROGS` |
| Blog list (titles, categories) | `const ART` |
| Full blog articles | `const POSTS` |
| Sponsor page and tiers | `sponsor:` |
| Donate page and preset amounts | `donate:` |
| Merchandise products, names, prices | `merch:` |
| Contact page | `contact:` |
| Community agreements | `const accHTML` |
| Ticket types and prices (what visitors see) | `const tiers` |
| Privacy, Terms and Cookies wording | `function legal` |
| Photo choices | `const IMG` (then the files in `assets/images/`) |

To change a **phone number or email everywhere**, search for it (for example `254748432360`) and change every result. It appears in `index.html` and `js/app.js` and in `api/_lib/templates.js` (the emails).

## Changing prices (important)
Prices are shown on the site **and** checked on the server, so change them in both places or customers will see a different price from the one charged:
- **Merchandise:** `js/app.js` (search `merch:`) and `api/_lib/catalog.js` (`PRODUCTS`).
- **Tickets:** `js/app.js` (search `const tiers`) and `api/_lib/catalog.js` (`TIERS`).
- **A new event:** add it to `const EV` in `js/app.js` **and** `EVENTS` in `api/_lib/catalog.js`.

## Colours and fonts
At the top of `css/styles.css`, `--pk` is the pink, `--jet` is the black. Change the value (for example `#EC4899`) and the whole site updates.

## Rules that stop the site breaking
- Keep the **quote marks** around text exactly as they are. Only change the words inside.
- Inside single quotes `'...'`, an apostrophe breaks the code. Use the curly apostrophe **’** (for example `we’ll`) instead of `'`.
- Don't delete the backtick ` characters or the `${...}` pieces. They are part of the page.
- Make small changes and commit often. If something breaks, open **History** on the file in GitHub and click **Revert** or copy the old version back.
- Check your live site after each change.
