# Design system

The public app follows a green "medical app" look: a green header and home banner, white rounded cards on a light grey-green background, and circle buttons for services.

## Colours

Defined as Tailwind theme colours in `src/styles.css`.

| Token | Hex | Use |
|---|---|---|
| `brand-50` | `#e6fcf5` | Light tint backgrounds, active menu item, highlighted dropdown row |
| `brand-100` | `#c3fae8` | |
| `brand-200` | `#96f2d7` | |
| `brand-500` | `#12b886` | |
| `brand-600` | `#0ca678` | |
| `brand-700` | `#087f5b` | Main brand colour: toolbar, buttons, focus rings, icons |
| `brand-800` | `#066649` | Link text, "add new place" row |
| `brand-900` | `#04503a` | Headings on light backgrounds, selected text |
| `tip-50` | `#fff9db` | Daily-tip card background |
| `tip-900` | `#5c3d00` | Daily-tip card text |

White text on `brand-700` has a 5.5:1 contrast ratio, which passes WCAG AA. Ionic variables: `--ion-toolbar-background: #087f5b`, `--ion-toolbar-color: #fff`, page background `#f5f7f6`.

## Shared pieces in `src/styles.css`

- `.card`: white, 1rem radius, light border and shadow.
- `.section-head` and `.see-more`: a section title with a "see all" link at the other end.
- `.h-scroll`: horizontal scrolling row (recent doctors on home).
- `.control`: text inputs, selects and the searchable dropdown trigger; red border when `aria-invalid="true"`.
- `.focus-ring`: 2px brand outline on keyboard focus.
- `[dir='rtl'] .flip-rtl`: flips arrow icons that point "forward".
- `ion-modal.filter-sheet`: the filter sheet, a plain modal pinned to the bottom of the screen (see [filter-sheet-mobile-fixes.md](filter-sheet-mobile-fixes.md)).

## CSS layering with Ionic and Tailwind 4

**Problem:** Ionic's global CSS is not in a cascade layer, so it beat Tailwind utilities. For example, `text-lg` on headings did nothing and `mt-4` computed to 0.

**Fix:** import Ionic's `normalize.css` and `typography.css` into Tailwind's `base` layer, and reset heading margins there:

```css
@import '@ionic/angular/css/core.css';
@import '@ionic/angular/css/structure.css';
@import '@ionic/angular/css/normalize.css' layer(base);
@import '@ionic/angular/css/typography.css' layer(base);
@import 'tailwindcss';
@layer base { h1, h2, h3, h4, h5, h6 { margin: 0; } }
```

## Layout notes

- Doctor lists use a 2-column grid on phones and 3 on wider screens (`grid-cols-2 sm:grid-cols-3`).
- Location dropdowns stack one per line on phones and sit two per row from the `sm` breakpoint, so the dropdown search list has room.
- Accessibility target: AXE clean and WCAG AA (contrast, focus management, ARIA), per `AGENTS.md`.
