# Daily tip ("كل يوم معلومة")

A short general health tip shown on the home page, managed by admins.

## Database

Migration `supabase/migrations/20261119000001_health_tips.sql` creates `health_tips`:

| Column | Rule |
|---|---|
| `text_ar` | Required, 10 to 300 characters |
| `text_en` | Optional, 10 to 300 characters when given |
| `is_active` | Only active tips are shown |
| `sort_order` | Whole number, 0 or more |
| `created_at`, `updated_at` | `updated_at` maintained by the `set_updated_at` trigger |

Security (enforced in the database):

- Grants: all privileges revoked from `anon` and `authenticated`, then `select` for both and `insert`, `update`, `delete` for `authenticated`.
- RLS policy "health_tips: public reads active": anyone may read active tips.
- RLS policy "health_tips: admin manages": only `is_admin()` may read hidden tips or write.

The migration seeds 7 general tips (sort orders 10 to 70). They are general advice, not records of real people.

## Tests

`supabase/tests/security.test.sql` covers: visitors see active tips only and cannot insert; a signed-in non-admin cannot insert and their updates and deletes affect no rows; an admin sees hidden tips and can insert and delete. The file's plan is 95 assertions in total.

## App

- `HealthTipsService.today()` (`src/app/features/health-tips/health-tips.service.ts`) loads the active tips and picks one with `pickForDay(tips, now)`: `Math.floor(now / 86_400_000) % tips.length`. The tip stays the same for a whole day (UTC) and moves to the next one each day, wrapping around. Unit-tested in `health-tips.service.spec.ts`.
- The home card shows only when there is a tip, in English when the app is in English and an English text exists, otherwise in Arabic (with the right `lang` attribute).
- Admin page `/admin/tips` (`src/app/features/admin/health-tips/`): list with search and status filter, on/off toggle, edit, and delete with a confirmation. The add/edit dialog is a Signal Form (Arabic text, optional English text, order, active).

## Deploying

Push the migration to the hosted project (`npx supabase db push`) before deploying a web build that reads the tips.
