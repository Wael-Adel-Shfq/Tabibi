# Operations

Command reference used during development. The main [README](../README.md) has the full setup.

## Local development

```powershell
npm run db:start
```

```powershell
npm run functions:serve
```

```powershell
npm run start:local
```

The local Supabase stack uses ports 55321 (API), 55322 (database) and 55323 (Studio). Apply new migrations to a running local stack with:

```powershell
npx supabase migration up --local
```

## Tests and build

```powershell
npm run db:test
```

```powershell
npm test -- --watch=false
```

```powershell
npm run build
```

Expected at the end of the November 2026 sessions: 95 SQL assertions, 22 unit tests in 6 files, and a clean production build.

## Android and iOS

Rebuild the web app and copy it into the native projects after every change:

```powershell
npm run build; npx cap sync android
```

Touch scrolling, the on-screen keyboard and the hardware back button behave differently on a device than in a desktop browser, so check filter and dropdown changes on a phone.

## Edge Function `submit-doctor`

If suggesting a doctor fails on the live site with a CORS error ("Response to preflight request doesn't pass access control check: It does not have HTTP ok status"), the function is usually not deployed: the preflight request gets a 404.

Set the rate-limit salt once per hosted project (any long random string; never commit it), then deploy the function without JWT verification, since visitors are not signed in:

```powershell
npx supabase secrets set RATE_LIMIT_SALT=YOUR-LONG-RANDOM-STRING
```

```powershell
npx supabase functions deploy submit-doctor --no-verify-jwt
```

The platform gives the function `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` automatically. The service role key never appears in the app.

## Deploying changes from these sessions

| Change | Needs |
|---|---|
| Daily tips | Migration `20261119000001_health_tips.sql` pushed (`npx supabase db push`), then a web build |
| Two-step Cairo and Giza, searchable dropdowns, filter sheet fixes, direct neighbourhood filter | Web build (and `cap sync` for the apps) only; no database change |
