# Filter sheet: problems and fixes

The filter sheet is the bottom modal opened by the square filter button in `app-directory-search` (home, doctors and facilities pages). The Android app is a Capacitor build of the same web app. These are the problems found, in the order they were reported.

## Round 1: keyboard, back button, scrolling

| Symptom | Cause | Fix |
|---|---|---|
| Opening a dropdown brought up the keyboard, which covered the list | Opening moved focus straight into the search box | On touch screens, focus the list instead; the keyboard appears only when the search box is tapped, and the field then scrolls to the top so the list sits above the keyboard |
| Android back closed the whole sheet | Ionic gives the hardware back button to the top overlay (priority 100) | While a list is open, `Platform.backButton.subscribeWithPriority(101, …)` closes just the list |
| The sheet did not scroll | The sheet had no height limit and no scrolling area | The sheet is limited to 88% of the screen (`88dvh`, which shrinks with the keyboard); its title and buttons stay fixed and the filters between them scroll (`.sheet-body`) |

## Round 2: touching the list closed it

**Symptom:** dragging inside an open list to scroll it closed the list (the sheet stayed open). It happened without the keyboard.

**Cause:** the sheet was an Ionic *sheet modal* (`initialBreakpoint` / `breakpoints`). When a drag starts and the list is at its top, Ionic's swipe-to-close gesture takes over the touch, blocks the scroll, and **moves focus to the modal element**. The dropdown saw focus going to an element outside it and closed. A first fix (ignore focus going nowhere) did not cover this, because focus did go somewhere: to the modal.

**Fix:**

- The filter sheet is now a plain modal pinned to the bottom (no breakpoints, so no swipe gesture). In `src/styles.css`:

  ```css
  ion-modal.filter-sheet {
    --width: 100%;
    --max-width: 40rem;
    --height: auto;
    --border-radius: 1.25rem 1.25rem 0 0;
    align-items: flex-end;
  }
  ```

  It closes with its ✕ button, a tap on the dark backdrop, Escape, or Android back. Dragging it down no longer closes it.
- The dropdown also ignores focus moving to an element that contains it.

Confirmed working on the Android app by the project owner.

## Round 3: sheet stuck open on the web, pages not scrolling

**Symptom (web):** after choosing filters and pressing **Show results**, the sheet stayed on screen; afterwards the doctor details and add-doctor pages would not scroll. It worked on Android.

**Cause:** on the home page, **Show results** closed the sheet and immediately switched to the doctors tab. Leaving the page while the closing animation was running stopped the animation from finishing, so the modal stayed in the DOM, sometimes invisible, on top of every page and blocking scrolling. Timing made it show more on the web than on the phone.

**Fix:** `showResults()` now only closes the sheet and sets a flag; the search (and the tab switch) runs in `onSheetDismissed()`, bound to the modal's `didDismiss`. Closing the sheet any other way does not search.

Checked in the browser: three home → filter → Show results runs in a row left no modal behind, and the detail and suggest pages scrolled afterwards.

## Things to keep in mind

- Avoid Ionic sheet modals (`breakpoints`) for content with its own scrolling lists or custom focus handling; the swipe gesture takes over touches and moves focus.
- Never navigate away from a page while one of its inline modals is still animating closed; wait for `didDismiss`.
- Emulated touch in a desktop browser does not reproduce real Android touch-scroll or the hardware back button. Test those on a device after `npx cap sync android`.
