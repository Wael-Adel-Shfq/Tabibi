# Tabibi (طبيبي): Medical Directory

An Arabic-first, mobile-first directory of doctors, laboratories, pharmacies and medical centers in Egypt. Visitors browse and search without an account and can suggest a doctor. Administrators curate every record from a protected dashboard.

- **App:** Angular 22 (standalone, zoneless, signals, Signal Forms), Ionic 9 for the public app, Angular Material 22 for the admin area, Tailwind CSS 4, ngx-translate (Arabic and English, RTL/LTR).
- **Backend:** Supabase (Postgres with Row Level Security, Auth, Storage, one Edge Function).
- **Native:** Capacitor 8 projects for Android and iOS.

## How security works

Every rule is enforced by the database. The Angular route guard only improves navigation.

| Data | Visitors (`anon`) and signed-in non-admins | Admins (`profiles.role = 'admin'`) |
|---|---|---|
| Locations, specialties | Read active rows only | Full management |
| Doctors, facilities | Read active rows whose whole location chain is active | Full management |
| Advertisements | Read active rows inside their display period and active location | Full management |
| Doctor submissions | No access at all | Read, review, delete |
| Profiles | Read own row | Read all |
| Ad images (Storage) | Public download only | Upload, replace, delete |

- **Suggestions go through the `submit-doctor` Edge Function.** It validates the input, ignores bot submissions (honeypot field), rate-limits to 5 per hour per salted IP hash, and inserts the row as `pending`. Clients have no `INSERT` grant on `doctor_submissions`.
- **Approvals happen in one transaction.** `approve_submission()` checks the caller is an admin, refuses likely duplicates (same phone, or a similar name in the same governorate) unless the admin confirms, creates the doctor, and records the reviewer and review time.
- **Review fields are locked.** A trigger blocks direct updates to `status`, `reviewed_by`, `reviewed_at` and `approved_doctor_id`, so they can only change through the review functions.
- **No one can grant themself admin.** No client role can insert or update `profiles`. Roles are changed only by SQL run as the database owner.
- **The service role key never reaches the app.** It exists only as an Edge Function secret. The app uses the publishable key.

The SQL tests in `supabase/tests/security.test.sql` (95 assertions) cover the allowed and denied cases for visitors, a normal user, and an admin.

## Locations

Locations form one tree in the `locations` table:

| Governorate | Under it | Under that | Under that |
|---|---|---|---|
| Cairo | Region (Eastern, Northern, Southern, Western, New Urban Cities) | District or city | Area |
| Other governorates | District, center or city | Area (a center may also contain cities) | |

For example, Cairo → Southern Region → Helwan → Hadayek Helwan, or Minya → Mallawi → Tuna El Gebel.

- The database enforces which kinds may sit under which.
- Doctors, facilities and suggestions must be placed at least at a district, center or city level; the area is optional.
- Advertisements can target any level, or none for everywhere.
- Every record stores its ancestor chain (`location_path`), so filtering by any level also returns everything beneath it.
- Moving a location in the admin moves everything under it, including the records placed there.
- Deactivating a location hides it and everything under it from visitors.
- **Cairo and Giza take two steps** wherever doctors and facilities are filtered or added (public filters, the suggestion form, the admin doctor, facility and review forms, and the admin list filters): the governorate, then one "District / neighbourhood" list holding every place under it (districts, cities and areas; regions left out), with no third dropdown. Other governorates keep their levels. The list of two-step governorates is `TWO_LEVEL_GOVERNORATES` in `src/app/core/models/entities.ts`.
- In the visitor filter, the "District / neighbourhood" dropdown can be used before choosing a governorate: it lists every place in the country with where it is, and picking one fills in the governorate. See [docs/locations-and-filters.md](docs/locations-and-filters.md).
- Regions are only for organising Cairo in **Admin → Locations** and for ad targeting; the public pages leave them out of the location text.

Adding places:

- **Admins** add districts, centers, cities and areas in **Admin → Locations**, or directly from the doctor, facility and suggestion-review forms by choosing **"+ Add a new place"** in the location dropdown.
- **Visitors** suggesting a doctor pick from the list. If their place is missing, they choose **"+ Add a new place"** and type its name. The suggestion is stored with that proposed name under the deepest place they picked, and nothing is added to the public list. When reviewing it, the admin picks the existing place or creates it (pre-filled with the proposed name) before approving.
- A level with nothing added yet still appears in the dropdowns, marked "nothing added yet", so it is clear the list is empty rather than broken.

The 27 governorates and Cairo's 5 regions are seeded. Districts, centers, cities and areas are added in **Admin → Locations**. Areas created before this structure existed were converted to districts directly under their governorate; move them under the right Cairo region from the same page.

## Project layout

```
src/app/
  core/          Supabase client, auth, i18n, models, toast
  shared/        loading/error/empty states, form field, location filter, ad slot, utils
  features/
    home/ doctors/ facilities/ doctor-submissions/ advertisements/ locations/ shell/
    admin/       login, shell, dashboard, locations (tree), lookups (specialties),
                 doctors, facilities, submissions, advertisements
public/i18n/     ar.json, en.json
supabase/
  migrations/    schema, security (grants, RLS, RPCs), storage, reference data
  functions/submit-doctor/
  tests/         pgTAP security tests
  scripts/       create-local-admin.sh
android/ ios/    Capacitor native projects
```

## Prerequisites

- Node.js 22+ and npm
- Docker Desktop (for the local Supabase stack and the SQL tests)
- The Supabase CLI is installed as a dev dependency: use `npx supabase …`

## Local development

```bash
npm install
```

```bash
npm run db:start
```

This starts the local Supabase stack (API on port 55321, database on 55322, Studio on 55323). It applies all migrations, including the 27 governorates and the starter specialties.

```bash
npm run functions:serve
```

Leave that running in its own terminal. It serves the `submit-doctor` function.

```bash
npm run admin:local
```

This creates the local test admin from `LOCAL_ADMIN_EMAIL` / `LOCAL_ADMIN_PASSWORD` (defaults in `.env.example`). It refuses to run against anything other than a local stack.

```bash
npm run start:local
```

The app runs against the local stack at http://localhost:4200, and the admin area is at `/admin`. Before adding doctors or facilities, add districts, centers or cities under a governorate in **Admin → Locations**.

`npm start` uses `src/environments/environment.ts` (the hosted development project) instead.

### Tests

```bash
npm run db:test
```

```bash
npm test -- --watch=false
```

```bash
npm run build
```

## Configuration

The app reads public configuration from `src/environments/`:

| File | Used by | Contents |
|---|---|---|
| `environment.ts` | `ng serve`, development builds | Hosted development project URL and publishable key |
| `environment.prod.ts` | `ng build` (production) | Hosted production project URL and publishable key |
| `environment.local.ts` | `npm run start:local` | Local stack URL and the CLI's built-in local key |

Only publishable keys belong in these files. `.env.example` lists the public values and the local-only test admin.

## Deploying the backend to a hosted project

Run these once for each hosted project (development, then production).

```bash
npx supabase login
```

```bash
npx supabase link --project-ref YOUR-PROJECT-REF
```

```bash
npx supabase db push
```

```bash
npx supabase secrets set RATE_LIMIT_SALT=$(openssl rand -hex 32)
```

```bash
npx supabase functions deploy submit-doctor --no-verify-jwt
```

The function gets `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` automatically from the platform. `--no-verify-jwt` is needed because visitors are anonymous.

Then, in the Supabase dashboard for that project:

1. **Authentication → Sign In / Providers:** turn off **Allow new users to sign up**. Admin accounts are created by you, not by visitors.
2. **Authentication → URL Configuration:** set the site URL to where the app is hosted.

### Create the first admin

1. **Authentication → Users → Add user:** create the admin with an email and a strong password, and tick "Auto confirm".
2. **SQL Editor:** this runs as the database owner, which is the only role allowed to change roles.

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@example.com');
```

To remove admin rights, run the same statement with `role = 'user'`.

## Deploying the web app

```bash
npm run build
```

Upload `dist/Tabibi/browser/` to any static host. Configure the host to serve `index.html` for unknown paths, because the app uses client-side routing.

## Native apps (Capacitor)

```bash
npm run build
```

```bash
npx cap sync
```

```bash
npx cap open android
```

`npx cap open ios` needs a Mac with Xcode. Change `appId` in `capacitor.config.ts` before you publish to a store.

## Advertisements

- The admin form starts with **Ad type**: *Fixed in page* or *Floating (popup)*. The placement list then shows only that type's placements.
- Slot placements (inside the page): `home_top`, `home_middle`, `doctors_list`, `facilities_list`.
- Popup placements (a card over the page, with a close button): `popup_home`, `popup_doctors`, `popup_facilities`. Each popup ad has:
  - **Show after**: seconds after the page opens (0–120).
  - **Close automatically after**: seconds (3–300), shown as a countdown that pauses while the visitor hovers over or focuses the card. Leave it empty to keep the popup until it is closed.
  - **Don't repeat within**: hours before the same visitor sees that ad again (0 = every visit). This is remembered on the visitor's device only.
  - One popup at most per page visit; it never carries over to another page.
- An ad shows only while it is active and the current time is inside its optional start and end dates. Ads with a governorate show only when the visitor filters by that governorate or by none.
- Images are resized in the browser to a maximum width of 1200 px and saved as WebP under a random file name. The bucket accepts WebP, JPEG or PNG up to 2 MB. Replacing or deleting an ad deletes its old image.

## Doctor and facility images

- Optional; added, replaced or removed in the admin doctor and facility forms.
- Stored in the public `listing-images` bucket, which has a hard 1 MB limit and accepts WebP, JPEG and PNG. Only admins can upload or delete.
- Photos are resized in the browser to 800 px wide and saved as WebP (lowering quality if needed), so typical phone photos stay well under 1 MB.
- Replacing or removing an image, or deleting the doctor or facility, deletes the old file.

## Daily tips (كل يوم معلومة)

The home page shows one general health tip a day. Admins manage the tips in **Admin → كل يوم معلومة** (Daily tips): add, edit, turn off or delete them.

- The page rotates through the active tips in their display order, one per day, and starts again after the last. Every visitor sees the same tip on the same day.
- The Arabic text is required (10–300 characters). The English text is optional; without it, the English site shows the Arabic text.
- When no tip is active, the card is hidden.
- Seven general starter tips are added by the migration; edit or replace them as you like.

## More notes

The [docs](docs/README.md) folder has design notes, a changelog of the November 2026 work, the searchable dropdown component, and the filter sheet fixes for Android and the web.

## Out of scope

Payments, ad analytics, bookings, reviews, doctor accounts and push notifications are not part of this MVP.
