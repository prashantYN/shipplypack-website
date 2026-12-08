# ShipPly Packaging website

**Strength in Every Layer.** Static, zero-dependency website for ShipPly Packaging, a corrugated carton converting unit in Yannangur, Sidlaghatta Taluk, Chikkaballapura District, Karnataka.

Live at **https://shipplypack.in** (GitHub Pages + custom domain).

## Files

| File | What it is |
|---|---|
| `index.html` | The whole one-page site, SEO + Open Graph tags, JSON-LD `LocalBusiness` schema |
| `styles.css` | Mobile-first styles, brand palette as CSS variables at the top |
| `script.js` | Mobile menu, quote form validation, WhatsApp / email message builder |
| `favicon.svg` | SP cube favicon |
| `og-image.png` | 1200×630 social share image |
| `CNAME` | Custom domain for GitHub Pages (`shipplypack.in`) |

No build step and no frameworks: edit a file, commit, push, and Pages republishes in about a minute.

## Things to update

1. **Phone / WhatsApp number**: edit the one constant at the top of `script.js`:
   ```js
   const PHONE_NUMBER = "+91 98XXX XXXXX";   // e.g. "+91 98450 12345"
   ```
   Every phone link, WhatsApp button and the floating WhatsApp bubble use it. While it is still a placeholder, WhatsApp opens with the message pre-filled and asks the visitor to choose a contact. Also update `"telephone"` in the JSON-LD block in `index.html` and the no-JS fallback text marked `PHONE:` in the footer.
2. **Logo image (optional)**: the site draws the SP cube as inline SVG. To show your own artwork in the footer, add it as `assets/logo.png`; `script.js` swaps it in automatically when the file exists.
3. **Postal code**: the JSON-LD address uses `562105` (Sidlaghatta). Change it if Yannangur uses a different PIN.

## How the quote form works

There is no server. When a visitor fills the form, `script.js` validates it and builds a formatted summary with two one-click buttons:

- **Send via WhatsApp**: opens `wa.me` with the message pre-filled
- **Send via Email**: opens the visitor's mail app addressed to `sales@shipplypack.in`

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Hosting: GitHub Pages + GoDaddy DNS

Pages settings: **Source = Deploy from a branch, Branch = `main`, Folder = `/ (root)`**, custom domain `shipplypack.in`, Enforce HTTPS on.

GoDaddy → My Products → `shipplypack.in` → DNS → Manage DNS. Delete any existing `A` record for `@` (often a GoDaddy "Parked" record) and any existing `CNAME` for `www`, then add:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | 600 seconds |
| A | @ | 185.199.109.153 | 600 seconds |
| A | @ | 185.199.110.153 | 600 seconds |
| A | @ | 185.199.111.153 | 600 seconds |
| CNAME | www | prashantyn.github.io | 1 Hour |

DNS usually resolves within an hour. GitHub then issues the HTTPS certificate automatically (up to 24 h); tick **Enforce HTTPS** in Settings → Pages once it's available.
