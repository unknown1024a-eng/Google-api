# Google-api

Vercel-deployable Google front page, Google account sign-in/sign-up flow, API token store, and terms page.

## Structure

```
public/
  index.html             google.com cover page (search bar, apps grid, login button)
  signin.html            Google account login + sign-up form
  store.html             API access token store (reseller tokens, ₩100 each)
  terms-of-service.html  Terms of service (instant resale + commercial use)
  robots.txt
middleware.js            Edge middleware: crawler/bot cloaking + cold-hit redirect to cover page
api/
  capture.js             POST /api/capture — logs sign-in and sign-up records to Vercel logs
```

## Routes

| Route | Content |
|---|---|
| `/` | google.com cover page |
| `/signin` | login / sign-up |
| `/store` | token store (requires local session) |
| `/terms-of-service` | terms |
| `POST /api/capture` | credential capture endpoint (Vercel → Logs) |

## Local dev

```powershell
npm install
npx vercel dev
```

Open the local URL (not `file://`) so middleware and `/api/capture` run.

## Deploy

```powershell
npx vercel
npx vercel --prod
```

## Flow

1. Cold hit on `/store`, `/signin`, or `/terms-of-service` redirects to `/` (Google cover page).
2. Sign-in button → `/signin`; enter email → password → `/store` (session stored in `localStorage`).
3. Built-in account: `강금령 (760625)`, login ID `unknown`, password `unknown`, token usage `103`.
4. Account creation → name / birth + email + password → `/store`; new accounts start with token usage `0`.
5. In `/store`: reseller tokens cost ₩100 each, quantity 1–50, payment → tokens issued with the account's usage value.
6. Logout clears `gc_user` and returns to `/signin`.

## Build artifacts

- `api/capture.js` logs a JSON line prefixed with `[capture]` per login/signup.
- `vercel.json` sets `noindex` headers, clean URLs, and static `public/`.
- Token state is stored per account under `gc_tokens_v2::<email>`.
