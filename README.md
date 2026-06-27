# GitHub Pages — Plaid OAuth universal link

These files must be served from **`https://fez099.github.io/`** so iOS recognizes
`https://fez099.github.io/plaid/` as a universal link and Plaid OAuth banks can
redirect back into Finance Tracker 2.

A GitHub Pages **user site** is the only place the AASA can live at the domain
root — the file MUST be reachable at `/.well-known/apple-app-site-association`
(no subpath), which only the `fez099.github.io` repo root provides.

## Publish (one time)

1. Create a **public** repo named exactly `fez099.github.io` (User → repo named
   `<username>.github.io`).
2. Copy the contents of this folder into the repo root, preserving the dotfiles:
   ```
   .well-known/apple-app-site-association
   .nojekyll
   plaid/index.html
   ```
   `.nojekyll` is essential — without it GitHub's Jekyll build drops the
   `.well-known` folder (Jekyll ignores dot-directories).
3. Commit + push. In the repo's **Settings → Pages**, confirm the source is the
   `main` branch root and that the site is published over HTTPS.

## Verify before testing in the app

```bash
# Must return the JSON below, HTTP 200, no redirect:
curl -i https://fez099.github.io/.well-known/apple-app-site-association

# Apple's CDN view (what iOS actually fetches) — should show the app's appID:
curl -i "https://app-site-association.cdn-apple.com/a/v1/fez099.github.io"

# Fallback page exists:
curl -i https://fez099.github.io/plaid/
```

Expected AASA body:

```json
{ "applinks": { "details": [ {
  "appIDs": ["9B6UPYDR8Z.com.fez.financetracker2"],
  "components": [ { "/": "/plaid/*" } ] } ] } }
```

Notes:
- Apple's CDN caches the AASA; after the first install of a build with the
  `applinks:fez099.github.io` entitlement it can take a few minutes to propagate.
  Reinstalling the app forces a re-fetch.
- The `/plaid/` page itself is just a fallback shown if the universal link
  doesn't fire — a successful OAuth never actually loads it.
