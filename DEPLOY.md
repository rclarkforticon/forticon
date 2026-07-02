# Deploying to discovery.forticon.com (Hostinger)

This is a static site (HTML/CSS/JS only) — no build step, no server-side code, no database. That makes Hostinger's standard web hosting a good fit.

## 1. Create the subdomain

1. Log in to **hPanel** (Hostinger's control panel).
2. Go to **Domains → Subdomains**.
3. Create a new subdomain: `discovery` on `forticon.com` → this gives you `discovery.forticon.com`.
4. Hostinger will automatically create a folder for it, usually at `public_html/discovery.forticon.com/` (or `public_html/discovery/` — hPanel shows you the exact path after creation). DNS is handled automatically since it's a subdomain of a domain already on your account — you don't need to add a separate CNAME record yourself.
5. Hostinger issues a free SSL certificate for the new subdomain automatically; this can take a few minutes to an hour to activate after creation.

## 2. Upload the files

Upload the **contents** of this project folder (not the folder itself) into the subdomain's document root:

```
discovery.forticon.com/  (or whatever hPanel named the folder)
├── index.html
└── assets/
    ├── css/styles.css
    ├── js/main.js
    └── img/forticon-logo-white.svg
```

Two ways to upload:

- **hPanel File Manager** (easiest): Files → File Manager → navigate to the subdomain folder → Upload → select all files/folders from this project, preserving the `assets/` structure.
- **FTP/SFTP**: Use the FTP credentials from hPanel (Files → FTP Accounts) with a client like FileZilla, and drag the same contents into the subdomain folder.

## 3. Verify

Visit `https://discovery.forticon.com` — you should see the intro screen with the Forticon logo and navy background. Click through the form once end-to-end as a test.

**Important:** the form won't successfully submit until you've completed the HubSpot setup in `HUBSPOT_SETUP.md` and replaced the placeholder Form GUID in `assets/js/main.js`. Until then, submissions will show the "Something went wrong" screen — that's expected, not a deployment bug.

## Updating the site later

Any time you edit `index.html`, `styles.css`, or `main.js`, just re-upload the changed file(s) to the same subdomain folder via File Manager or FTP. There's no build/compile step.
