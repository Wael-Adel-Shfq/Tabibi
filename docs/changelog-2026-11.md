# Changelog, November 2026

Requests in the order they were made, with what was changed for each. Each change was built, unit-tested, and (except where noted) checked in the browser at phone size before being handed over.

## 1. CORS error on `submit-doctor`

**Report:** suggesting a doctor on the live site failed with "Response to preflight request doesn't pass access control check: It does not have HTTP ok status".

**Cause:** the Edge Function was not deployed to the hosted project, so the preflight `OPTIONS` request got a 404. The code was fine.

**Fix:** deploy the function (no code change). See [operations.md](operations.md#edge-function-submit-doctor).

## 2. New search and filter, two-step Cairo, new design

**Request:** a rounded "search anything" field with a square filter button (from a reference image); Cairo picked in two steps (governorate, then city); a design close to a green medical app (banner, service circles, daily-tip card, doctor photo cards).

**Changes:**

- New shared component `src/app/shared/components/directory-search/`: the rounded search field, a square filter button with a badge counting active filters, an "active filters / clear" line, and a bottom sheet (`ion-modal`) holding the specialty (doctors only) and location filters with **Clear** and **Show results** buttons. An `on-brand` host class styles it for the green home banner.
- Home page redesign: green rounded hero with greeting and search; ad slot; "الخدمات" circle buttons; specialty chips; the daily-tip card; a horizontal list of recent doctors with "مشاهدة الكل" links.
- Doctor cards became vertical tiles with a square photo, a whole-card link, specialty and place, and round icon-only contact buttons (`contact-actions` gained a `compact` input; `listing-photo` gained a `fill` size).
- Doctor detail page: green header band, overlapping profile card, and a "معلومات العيادة" section listing governorate, district and address.
- Facilities list: same search component, facility types as rounded chips under it.
- Cairo regions hidden from visitors (`skipRegions` on the picker; `withoutRegions()` for the place text on cards and details).
- See [design-system.md](design-system.md) for colours and the CSS layering fix.

## 3. Admin management of the daily tip

**Request:** "no place for add section every day information".

**Changes:** new `health_tips` table, RLS policies, pgTAP tests, admin page at `/admin/tips`, and the home card reading from the database. Details in [health-tips.md](health-tips.md).

## 4. Side menu

**Request:** "add side menu contain all items and add it's icon in tabs only".

**Changes:**

- `ion-menu` in `src/app/features/shell/` listing home, doctors, each facility type (lab, pharmacy, medical center), and "suggest a doctor". Facility items open the facilities tab on that type.
- A hamburger button (`ion-menu-button`) in the header of the tab pages; detail pages keep their back button.
- The project owner later added a WhatsApp "تواصل معنا" item, moved the language switch to a button at the bottom of the menu, and left a `whatsapp: any;` property in `shell.ts` that nothing uses (it can be deleted).

## 5. Cairo and Giza in exactly two steps everywhere

**Request:** "in cairo and giza two layer only 1-governorate 2-region or neighborhood", for filters and for adding doctors or facilities.

**Changes:**

- `TWO_LEVEL_GOVERNORATES` (`Cairo`, `Giza`) in `src/app/core/models/entities.ts`.
- `LocationsService.placesUnder(governorateId)`: every active place under a governorate except regions, as one list sorted by name.
- `twoLevel` input on `app-location-picker`; turned on in the public filter, the suggest form, the admin doctor, facility and review forms, and the admin list filters.
- The second dropdown is labelled "الحي / المنطقة" (`locations.placeLevel`).
- Ad targeting and **Admin → Locations** keep the full tree.

Details in [locations-and-filters.md](locations-and-filters.md).

## 6. Searchable dropdowns (like PrimeNG Select)

**Request:** "need to add filter in each list something like select module in PrimeNG".

**Decision:** built in-house as `app-search-select` instead of installing PrimeNG. A new UI library is a large dependency whose styles would clash with Ionic and Tailwind.

**Used for:** specialties (filter sheet, suggest form, admin doctor form, admin doctors list filter, submission review); every location level; the parent dropdown in the admin location dialog. Short lists (status, facility type, ad placement) stay as native selects.

Details in [searchable-dropdown.md](searchable-dropdown.md).

## 7. Filter sheet problems on Android (three rounds)

1. The keyboard covered the list, Android back closed the whole sheet, and the sheet did not scroll.
2. Touching the list to scroll closed the list.
3. On the web, "Show results" from the home page left the sheet stuck on screen, and other pages (doctor details, add doctor) stopped scrolling.

All are fixed; causes and fixes are in [filter-sheet-mobile-fixes.md](filter-sheet-mobile-fixes.md). The project owner confirmed rounds 1 and 2 on the Android app.

## 8. Pick a district or neighbourhood directly

**Request:** "allow direct filter with district / neighbourhood".

**Changes:**

- In the visitor filter, the "الحي / المنطقة" dropdown is shown before a governorate is chosen and lists every place in the country, labelled with where it is ("مدينة نصر — القاهرة", "تونا الجبل — ملوي، المنيا").
- Picking one fills in the governorate and any levels in between from the place's stored path.
- `LocationsService.allPlaces()` loads the list in pages of 1000 rows (the API maximum).
- `directPlaces` input on the picker, turned on only in `app-location-filter`. Forms that create records still start from the governorate.
- Unit tests: `src/app/shared/components/location-picker/location-picker.spec.ts`.
- Not yet checked in the running app (the browser preview was unavailable at the time).

## Translation keys added in these sessions

| Key | Arabic | English |
|---|---|---|
| `home.greeting`, `home.services`, `home.specialties`, `home.seeAll` | home page headings | |
| `doctors.info` | معلومات العيادة | Clinic information |
| `search.filters`, `search.filtersActive`, `search.filtersButton`, `search.filtersTitle`, `search.clear`, `search.showResults` | filter button and sheet | |
| `tips.title` | كل يوم معلومة | Daily health tip |
| `admin.nav.tips`, `admin.tips.*`, `fields.tipAr`, `fields.tipEn`, `hints.tipText`, `hints.tipEnglish`, `hints.tipOrder` | admin tips page | |
| `nav.menu`, `nav.openMenu`, `nav.more` | side menu | |
| `locations.placeLevel` | الحي / المنطقة | District / neighbourhood |
| `select.search` | ابحث في القائمة | Search the list |
| `select.options` | الخيارات | Options |
| `select.noMatch` | لا توجد نتائج مطابقة | No matching results |

## Test counts at the end of the sessions

- Unit tests (Vitest through `ng test`): 22 passing in 6 files.
- SQL security tests (pgTAP): 95 assertions passing.
- Production build: passing.
