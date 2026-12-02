# Tabibi project notes

Notes collected from the November 2026 development sessions: what was built, why, how it works, and what went wrong along the way. The main [README](../README.md) remains the reference for setup, security and deployment; these files add detail.

| File | What it covers |
|---|---|
| [changelog-2026-11.md](changelog-2026-11.md) | Every request in the sessions and what was changed for it, in order |
| [design-system.md](design-system.md) | The green medical look: colours, layout pieces, CSS layering with Ionic and Tailwind |
| [locations-and-filters.md](locations-and-filters.md) | The location tree, two-step Cairo and Giza, picking a neighbourhood directly, the shared filter state |
| [searchable-dropdown.md](searchable-dropdown.md) | The `app-search-select` component (a PrimeNG-style Select with a search box): API, behaviour, accessibility |
| [filter-sheet-mobile-fixes.md](filter-sheet-mobile-fixes.md) | Problems found on Android and the web with the filter sheet, their causes and fixes |
| [health-tips.md](health-tips.md) | The daily tip ("كل يوم معلومة"): table, security, admin page, how a tip is chosen |
| [operations.md](operations.md) | Commands for building, testing, deploying, and the Edge Function CORS fix |

## Ground rules for this project

These came from the original specification and still apply:

- Arabic first (RTL), bilingual Arabic and English.
- Ionic and Angular with standalone components; no inline templates or styles ("NO inline components").
- Supabase with Row Level Security on every table; admin rights are enforced in the database, not only by Angular route guards.
- Never expose the Supabase service role key in frontend code, and never put Supabase credentials or keys in source code.
- Do not upgrade dependencies automatically.
- Do not invent real doctor or facility records.
- The project owner commits and pushes; changes are left uncommitted for review.
