# Searchable dropdown (`app-search-select`)

`src/app/shared/components/search-select/` (`.ts`, `.html`, `.css`, `.spec.ts`).

A dropdown with a search box at the top of its list, similar to PrimeNG's Select with `filter` turned on. It was written for this project instead of installing PrimeNG, to avoid a large new dependency and style clashes with Ionic and Tailwind.

## Usage

With Signal Forms:

```html
<app-search-select inputId="d-specialty" [options]="locations.specialtyOptions()" [formField]="doctor.specialty_id" />
```

With a signal:

```html
<label for="da-specialty">…</label>
<app-search-select
  inputId="da-specialty"
  [options]="locations.specialtyOptions()"
  [(value)]="specialtyId"
  placeholder="filters.allSpecialties"
/>
```

The page's `<label for>` points at `inputId`, which is the id of the trigger button.

## API

| Member | Kind | Meaning |
|---|---|---|
| `value` | `model<string>` | Chosen value; `''` means nothing chosen |
| `options` | input | `{ value, label }[]` |
| `inputId` | input, required | Id of the trigger button |
| `placeholder` | input | Translation key shown when nothing is chosen (default `common.choose`) |
| `clearable` | input | Offer the placeholder as a row that clears the value (default true) |
| `actionLabel` | input | Translation key of an extra last row (e.g. "+ Add a new place"); picking it emits `action` and keeps the value |
| `disabled`, `invalid`, `touched` | inputs | Set by Signal Forms when used with `[formField]`; `touched` defaults to true so `invalid` shows as given without a form |
| `describedBy` | input | `aria-describedby` for the trigger |
| `picked` | output | The visitor chose a value (not emitted when set from outside) |
| `action` | output | The action row was chosen |
| `touch` | output | Focus left the control (Signal Forms marks the field touched) |
| `focus()` | method | Lets Signal Forms focus the control |

It implements `FormValueControl<string>` from `@angular/forms/signals`.

`normalizeForSearch()` is exported and tested. It makes searching ignore Arabic spelling variants: diacritics and tatweel removed; أ إ آ → ا, ة → ه, ى → ي; lower case. "اطفال" finds "أطفال" and "القاهره" finds "القاهرة".

## Behaviour

- The list opens **in the page flow** under the trigger, not floating, so sheets and dialogs never cut it off.
- **Computer:** opening focuses the search box. Arrow keys move, Home/End jump, Enter picks, Escape closes and returns focus to the trigger, Tab closes.
- **Touch screens** (`pointer: coarse`): opening focuses the list, not the search box, so the keyboard does not pop up. Tapping the search box brings up the keyboard, and the field scrolls to the top of its scroll area so the list stays above the keyboard.
- **Android back button:** while the list is open, a handler at priority 101 (above Ionic overlays at 100) closes just the list.
- **Closing rules:** the list closes on a pick, a tap outside the component, Escape, Tab or Android back. It stays open when focus goes nowhere (Android does this during a touch-scroll or when the keyboard closes) or moves to an element that contains the dropdown (for example a modal focusing itself). See [filter-sheet-mobile-fixes.md](filter-sheet-mobile-fixes.md) for why.
- Clicking a row with a mouse does not move focus out of the search box (`mousedown` default prevented on rows); touch is left alone so scrolling works.

## Accessibility

- Trigger: `<button role="combobox" aria-haspopup="listbox" aria-expanded aria-controls>`, named by the page's `<label>`, showing the chosen label as its text.
- Search box: `role="combobox"`, `aria-autocomplete="list"`, `aria-activedescendant` pointing at the highlighted row.
- List: `role="listbox"` with `tabindex="-1"` (focused on touch screens) and its own `aria-activedescendant`; rows are `role="option"` with `aria-selected`.
- "No matching results" is announced with `role="status"`.
- Highlighted rows have a visible outline; colours meet WCAG AA.

## Where it is used

- Specialty: filter sheet (`directory-search`), suggest form (with "تخصص غير موجود في القائمة" as the last option), admin doctor dialog, admin doctors list filter, submission review dialog.
- Every location level in `app-location-picker`.
- Parent dropdown in the admin location dialog (labels like "مدينة نصر (حي)", not clearable).
- Not used for short lists (status, facility type, ad placement), which stay native `<select>`.
