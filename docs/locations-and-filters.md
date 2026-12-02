# Locations and filters

## The location tree

All places live in one `locations` table: `parent_id`, `kind` (`governorate`, `region`, `district`, `center`, `city`, `area`), and `path` (uuid array of ancestor ids from the governorate down to the place itself, inclusive).

- Cairo: governorate → region (Eastern, Northern, Southern, Western, New Urban Cities) → district or city → area.
- Other governorates: governorate → district, center or city → area.
- Doctors, facilities and suggestions store `location_path`. Filtering uses `.contains('location_path', [id])`, so picking any level also returns everything beneath it.
- Records must sit at least at a district, center or city level (enforced in the database).
- Regions exist only to organise Cairo in **Admin → Locations** and for ad targeting. Visitors never see them: `withoutRegions()` removes them from place text, and `skipRegions` removes them from the dropdowns.

## The location picker (`app-location-picker`)

`src/app/shared/components/location-picker/`. Cascading dropdowns (each one is a searchable dropdown, see [searchable-dropdown.md](searchable-dropdown.md)) bound to `path` with `[(path)]`.

| Input | Meaning |
|---|---|
| `idPrefix` (required) | Prefix for element ids; unique on the page |
| `mode` | `'filter'` offers "All" at every level; `'form'` offers "Choose…" |
| `invalid` | Shows the error state |
| `allowAdd` | Adds a "+ إضافة مكان جديد…" row below the governorate level; emits `addRequest` with the parent |
| `skipRegions` | Replace a region in a list by the places under it |
| `twoLevel` | Cairo and Giza in two steps (below) |
| `directPlaces` | Country-wide place list before a governorate is chosen (below) |

Outputs: `selection` (most specific location chosen) and `addRequest`.

### Two-step Cairo and Giza (`twoLevel`)

For governorates in `TWO_LEVEL_GOVERNORATES` (`src/app/core/models/entities.ts`, matched on `name_en`), the picker shows:

1. **المحافظة** (governorate)
2. **الحي / المنطقة**: one list of every district, city and area under it, regions excluded, sorted by Arabic name (`LocationsService.placesUnder`).

There is no third level. The path stored is `[governorate, place]`. A record saved earlier with a longer path (for example through a region) is shown by its last id, so editing old records still works. "+ Add a new place" in this level adds the new place directly under Cairo or Giza; an admin can move it under a region later.

Used in: the visitor filter, the suggest form, the admin doctor, facility and submission-review forms, and the admin doctors and facilities list filters. Not used in ad targeting or **Admin → Locations**, which keep the full tree.

To make another governorate two-step, add its English name to `TWO_LEVEL_GOVERNORATES`.

### Picking a neighbourhood directly (`directPlaces`)

Only in the visitor filter (`app-location-filter`). Before a governorate is chosen, the second dropdown already shows and lists every active place below governorate level (no regions) across the country, labelled with where it is:

- مدينة نصر — القاهرة
- تونا الجبل — ملوي، المنيا

Picking one sets `path` to that place's stored `path`, so the governorate and any levels in between fill in by themselves. Cairo and Giza still show as two steps afterwards. Setting the governorate back to "الكل" shows the country-wide list again. Forms that create records do not use this; they always start from the governorate.

The list comes from `LocationsService.allPlaces()`, which reads in pages of 1000 rows (the API's `max_rows`) until done.

## `LocationsService` caching

`src/app/features/locations/locations.service.ts` caches each list for the session:

| Method | Cache key |
|---|---|
| `children(parentId)` | parent id, or `root` for governorates |
| `childrenSkippingRegions(parentId)` | built from `children` |
| `placesUnder(governorateId)` | `flat:<id>` |
| `allPlaces()` | `all` |
| `specialtyOptions` | computed signal of specialties as dropdown options, named in the current language |

`invalidate(parentId)` drops that parent's list plus every `flat:` list and the `all` list, then bumps `version`, so open pickers reload after an admin adds a place. `refresh()` drops everything.

## Shared filter state

`DirectoryFilterStore` (`src/app/features/locations/location-filter.store.ts`) holds the visitor's filters so they follow the visitor between tabs: `locationPath`, `locationId` (last id of the path), `doctorTerm`, `specialtyId`, `facilityTerm`, `facilityType`. Searching from the home page opens the doctors list already filtered; choosing a facility type in the side menu opens the facilities tab on that type.
