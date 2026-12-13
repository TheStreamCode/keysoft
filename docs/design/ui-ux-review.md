# UI/UX Review — Nocturne Sharpened

Review and first graphical refinement pass for Keysoft 3.3.4. The review covers the
Android-first flows, the development web target and the shared design system. It is
presentation-only: no crypto, storage, KDF, authentication behavior or service API
changed.

## Executive summary

Keysoft already had a coherent, accessible base: semantic light/dark tokens, a 4pt
spacing grid, responsive window classes and shared Dialog/BottomSheet/Toast/ListItem
primitives. The refinement keeps that identity and sharpens it rather than replacing it.

The main problems were hierarchy and legibility, not missing features:

- the palette sat very close to default Tailwind blue/slate;
- the system font carried the whole product, including secrets;
- every surface used the same rounded card with a border;
- all-caps micro overlines and repeated fade-up reveals made screens feel busy;
- several states relied on color alone (password strength, note color);
- the tab bar had no labels and the central "+" read as a fifth tab;
- the onboarding primary action was outline-only;
- the authentication screen kept hidden 1×1 test controls and an absolutely
  positioned error;
- loading used centered spinners, and some screens hard-coded layout values.

**Direction: Nocturne Sharpened.** Porcelain/ink surfaces, one cobalt accent, hairlines
and tonal surfaces instead of identical cards, IBM Plex Sans for UI and IBM Plex Mono
for secrets, editorial hierarchy, a segmented security gauge as the one memorable
element, and intentional motion instead of per-section fades.

## Design direction

1. **Calm instrument.** Hairlines, tonal surfaces and one accent. Shadows only for
   dialogs, sheets and the add action.
2. **Legible precision.** IBM Plex Sans for UI, IBM Plex Mono for secrets and PIN
   context, tabular numerals for scores and counts, sentence case.
3. **Editorial hierarchy.** Left-aligned titles with actions on content screens;
   centered, focused onboarding and authentication.
4. **One memorable element.** A segmented security gauge in Vault Health and the
   generator strength meter. Everything else stays quiet.
5. **Intentional motion.** One orchestrated onboarding reveal, press feedback,
   sheet/dialog transitions, and reduced-motion support.

## Findings

Severity: **P0** blocks clarity or accessibility, **P1** materially weakens the
experience, **P2** is polish. Status reflects this pass.

| ID  | Screen                         | Severity | Issue                                                                                  | Recommendation                                                            | Status      |
| --- | ------------------------------ | -------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------- |
| F01 | Tab bar                        | P0       | Four icon-only tabs plus a central "+" that looked like a fifth tab                    | Visible labels, clear selected state, separate filled add action          | Implemented |
| F02 | Auth                           | P0       | Hidden 1×1 test controls shipped in the tree; error absolutely positioned over the PIN | Dev-guard the test hooks; reserve an error slot with an alert role        | Implemented |
| F03 | Password card / detail / notes | P0       | Strength and note color communicated by a color-only dot                               | Non-color-only signal meter; tinted note surface plus color name          | Implemented |
| F04 | Home                           | P0       | Category chips were 40dp, below the 44dp target                                        | 44dp pill chips with selected state                                       | Implemented |
| F05 | Home                           | P0       | Empty state had no action                                                              | Filled "Add password" CTA and "Clear search" for no-result states         | Implemented |
| F06 | Generator                      | P0       | Strength bar always rendered full                                                      | Four-segment meter driven by the calculated score, with label and entropy | Implemented |
| F07 | Vault Health                   | P0       | Hard-coded 112pt bottom padding; plain Pressables                                      | Tokenized padding, MotionPressable, progressbar semantics                 | Implemented |
| F08 | Onboarding                     | P0       | Primary CTA was outline-only; weak first-run hierarchy                                 | Filled cobalt CTA, stronger hero, segmented progress bar                  | Implemented |
| F09 | Home / Notes                   | P0       | Loading used a centered spinner                                                        | Skeleton cards with reduced-motion fallback                               | Implemented |
| F10 | Tab bar / lists                | P0       | Add action and bar could cover the last list row                                       | 96pt list bottom padding; add action only on Vault                        | Implemented |
| F11 | Global                         | P1       | System font throughout; no typographic voice for secrets                               | Bundled IBM Plex Sans + IBM Plex Mono, six local weights                  | Implemented |
| F12 | Global                         | P1       | Palette close to default Tailwind blue/slate                                           | Cobalt accent, porcelain/ink neutrals, new semantic tokens                | Implemented |
| F13 | Global                         | P1       | All-caps micro overlines on list, settings, generator and health sections              | Sentence-case labels from the type scale; no text transforms              | Implemented |
| F14 | Global                         | P1       | Repeated per-section fade-up reveals                                                   | Removed from content screens; one orchestrated onboarding reveal          | Implemented |
| F15 | Global                         | P1       | Identical bordered cards and shadows everywhere                                        | Hairline groups, tonal surfaces, shadows only for overlays and add action | Implemented |
| F16 | Password card                  | P1       | `categoryColor` prop declared but unused; flat blue icon tile                          | Inset 3px category tick, neutral icon tile, signal strength meter         | Implemented |
| F17 | Notes                          | P1       | 6px dot was the only color cue; rows were flat dividers                                | Tinted note cards with a 4px color bar and translated color name          | Implemented |
| F18 | Note detail                    | P1       | Inline 34dp swatches without names; color-only selection                               | Bottom sheet with named colors, selected state and 56pt rows              | Implemented |
| F19 | Password detail                | P1       | Header ellipsis opened delete; hero and actions were undifferentiated                  | Header edit action; filled edit CTA; destructive delete separated         | Implemented |
| F20 | Password detail                | P1       | Secret value used 12pt type                                                            | Body-size IBM Plex Mono secret rendering                                  | Implemented |
| F21 | Generator                      | P1       | Use-password CTA outline-only; slider had no value semantics                           | Filled CTA, tonal regenerate, slider `accessibilityValue`                 | Implemented |
| F22 | Settings                       | P1       | Flat dense list; destructive rows looked neutral; export/import unexplained            | Grouped hairline cards, destructive titles, descriptions, tabular version | Implemented |
| F23 | Privacy / Open source          | P1       | Section titles in primary blue; weak reading rhythm                                    | Text-color headings with hairline rules; links stay underlined primary    | Implemented |
| F24 | Dialog                         | P1       | 16pt radius and large icon radius broke the overlay language                           | 20pt dialog, 12pt icon tile, 48pt actions                                 | Implemented |
| F25 | Toast                          | P2       | Compact 48pt toast with 32pt icon                                                      | 52pt toast, 36pt icon tile, 16pt radius                                   | Implemented |
| F26 | Home                           | P1       | Search used 14pt type; list heading was an uppercase overline                          | Body-size search, sentence-case label with tabular count                  | Implemented |
| F27 | Onboarding                     | P1       | Uppercase brand eyebrow and per-row fade-ups                                           | Hero mark tile, single reveal, sentence-case feature rows                 | Implemented |
| F28 | Auth                           | P1       | PIN dots and keypad were visually thin                                                 | 12pt dots, tonal 16pt-radius keys, biometric tint, avatar ring            | Implemented |
| F29 | Vault Health                   | P1       | Centered title and a 5pt progress track                                                | Left title with actions, 10-segment gauge, tabular metrics                | Implemented |
| F30 | Notes empty                    | P2       | Empty state only had a title                                                           | Filled "Create first note" CTA                                            | Implemented |
| F31 | Settings density               | P2       | Long single scroll with every advanced control                                         | Split into sub-pages or progressive disclosure                            | Deferred    |
| F32 | Tablet vault grid              | P2       | Two columns leave unused space on expanded widths                                      | Consider three columns for vault cards at large widths                    | Deferred    |
| F33 | Add action on tablet           | P2       | FAB aligns to the 720pt tab bar, not the 960pt content edge                            | Align FAB to the content gutter on expanded widths                        | Deferred    |
| F34 | Empty illustrations            | P2       | Empty states use a single icon                                                         | Add small editorial illustrations while keeping the quiet language        | Deferred    |
| F35 | Native-only validation         | P2       | Safe area, keyboard, Dynamic Type and physical keypad not exercised here               | Manual device pass before release                                         | Manual      |
| F36 | Dark Notes / tab bar           | P2       | Soft light blob at the bottom-left of the tab bar in dark captures                     | Pre-existing web-only rendering artifact; not caused by this pass         | Known       |

## Screenshots

The full matrix was captured at 390×844 (compact) and 1024×1366 (expanded), light and
dark. Images live in the session files, not in the repository:

- `screenshots/before/` — 36 baseline captures.
- `screenshots/after/` — 39 captures of the refined build, including the large-text pass.

| Flow                        | Before                                   | After                                           |
| --------------------------- | ---------------------------------------- | ----------------------------------------------- |
| Onboarding welcome (light)  | `before/01-onboarding-welcome-light.png` | `after/01-onboarding-welcome-light.png`         |
| Onboarding name (light)     | `before/02-onboarding-name-light.png`    | `after/02-onboarding-name-light.png`            |
| Onboarding PIN (light)      | `before/04-onboarding-pin-light.png`     | `after/03-onboarding-pin-light.png`             |
| Onboarding confirm (light)  | `before/06-onboarding-confirm-light.png` | `after/04-onboarding-confirm-light.png`         |
| Onboarding welcome (dark)   | `before/35-onboarding-welcome-dark.png`  | `after/30-onboarding-welcome-dark.png`          |
| Auth (light)                | `before/08-auth-light.png`               | `after/35-auth-light.png`                       |
| Auth (dark)                 | `before/29-auth-dark.png`                | `after/29-auth-dark.png`                        |
| Home empty (light)          | `before/07-home-empty-light.png`         | `after/33-home-empty-light.png`                 |
| Home list (light)           | `before/09-home-list-light.png`          | `after/05-home-list-light.png`                  |
| Home search (light)         | `before/10-home-search-light.png`        | `after/06-home-search-light.png`                |
| Home filter (light)         | `before/11-home-filter-light.png`        | `after/07-home-filter-light.png`                |
| Home list (dark)            | `before/26-home-dark.png`                | `after/23-home-dark.png`                        |
| Password detail (light)     | `before/12-password-detail-light.png`    | `after/08-password-detail-light.png`            |
| Password edit (light)       | `before/13-password-edit-light.png`      | `after/09-password-edit-light.png`              |
| Password create (light)     | —                                        | `after/10-password-create-light.png`            |
| Password detail (dark)      | `before/30-password-detail-dark.png`     | `after/27-password-detail-dark.png`             |
| Generator (light)           | `before/14-generator-light.png`          | `after/11-generator-light.png`                  |
| Generator (dark)            | `before/27-generator-dark.png`           | `after/24-generator-dark.png`                   |
| Notes list (light)          | `before/15-notes-list-light.png`         | `after/12-notes-light.png`                      |
| Notes list (dark)           | `before/28-notes-dark.png`               | `after/25-notes-dark.png`                       |
| Notes empty (light)         | —                                        | `after/34-notes-empty-light.png`                |
| Note detail (light)         | `before/16-note-detail-light.png`        | `after/13-note-detail-light.png`                |
| Note edit (light)           | `before/17-note-edit-light.png`          | `after/14-note-edit-light.png`                  |
| Color picker (light)        | `before/18-note-color-light.png`         | `after/15-note-color-sheet-light.png`           |
| Settings (light)            | `before/19-settings-light.png`           | `after/16-settings-light.png`                   |
| Settings (dark)             | `before/25-settings-dark.png`            | `after/22-settings-dark.png`                    |
| Bottom sheet (light)        | `before/20-sheet-light.png`              | `after/17-sheet-light.png`                      |
| Dialog (light)              | `before/21-dialog-light.png`             | `after/18-dialog-light.png`                     |
| Toast (dark)                | `before/31-toast-dark.png`               | `after/28-toast-dark.png`                       |
| Vault Health (light)        | `before/22-vault-health-light.png`       | `after/19-vault-health-light.png`               |
| Vault Health (dark)         | `before/32-vault-health-dark.png`        | `after/26-vault-health-dark.png`                |
| Privacy (light)             | `before/23-privacy-light.png`            | `after/20-privacy-light.png`                    |
| Open source (light)         | `before/24-opensource-light.png`         | `after/21-opensource-light.png`                 |
| Home tablet (light)         | `before/33-home-tablet-light.png`        | `after/31-home-tablet-light.png`                |
| Settings tablet (light)     | `before/34-settings-tablet-light.png`    | `after/32-settings-tablet-light.png`            |
| Home large text (light)     | —                                        | `after/36-home-large-text-light.png`            |
| Settings large text (light) | —                                        | `after/37-settings-large-text-light.png`        |
| Settings large text bottom  | —                                        | `after/38-settings-large-text-bottom-light.png` |

Not captured: the loading skeleton frame (the web mock resolves too quickly) and
native-only states (keyboard open, safe-area cutouts, physical keypad, Dynamic Type).

## Contrast

The proposed palette was validated against the existing WCAG AA tests before being
adopted. Measured ratios:

| Pair                        | Light | Dark  |
| --------------------------- | ----- | ----- |
| text on background          | 16.15 | 16.28 |
| textSecondary on background | 5.94  | 8.38  |
| textTertiary on background  | 4.81  | 6.11  |
| textTertiary on elevated    | 5.29  | 5.63  |
| error on background         | 5.11  | 8.33  |
| success on background       | 4.86  | 10.99 |
| warning on background       | 4.72  | 11.42 |
| onPrimary on primary        | 6.22  | 7.75  |

The light tertiary was adjusted from the proposed `#6D7583` (4.22:1) to `#646C7A`
(4.81:1) to keep the existing AA threshold. No test threshold was lowered.

## Accessibility

- Strength is communicated by the number of filled segments and a translated label,
  not by color alone.
- Note color is communicated by a tinted surface, a color bar and a translated color
  name; the picker names every option.
- Category chips are 44dp; keypad keys are 52dp; icon actions are 44/48dp.
- Errors use `accessibilityRole="alert"` and a reserved slot, so they no longer cover
  the PIN dots.
- Vault Health exposes the score as a progressbar with a value.
- The tab bar exposes `tab` roles and selected state; the add action is a separate
  `button`.
- Motion honors reduced motion: skeletons stop pulsing, reveals and sheet/dialog
  transitions are skipped, and press feedback keeps opacity only.
- Large text (1.3× simulation) keeps all four tab labels visible. Tab labels use the
  11pt micro variant with the 1.35 dense-chrome cap; Settings titles may wrap to two
  lines. A DOM check found no text-overflow or line-clamp clipping in Settings.
- All new strings use `t()` with IT/EN parity; the support address is untouched.

## Responsive

- Compact 390×844 and expanded 1024×1366 were captured.
- Home keeps two columns at expanded width with the 960pt content cap.
- Form and prose screens keep the 720pt readable width.
- Tab labels stay visible at compact width; the add action is hidden outside Vault so
  it cannot cover Notes or Settings content.
- Lists reserve 96pt at the bottom so the add action and bar never cover the last row.
- Vault Health no longer hard-codes 112pt; the padding is tokenized.
- At 1.3× text, the health strip allows two lines, Settings rows grow instead of
  clipping, and the four tab labels stay complete.

## Known issues

- The dark Notes captures show a soft light blob at the bottom-left of the tab bar.
  It is a pre-existing web-only rendering artifact, visible before this pass and not
  caused by the new bar; it is tracked as P2 and was not chased here.

## Performance

- Fonts are six local static files (~1.2 MB total) loaded once before first render.
  No runtime network request and no new package.
- Removed per-section Reanimated wrappers from Home, Notes, Note detail, Generator and
  Settings; entering animations now exist only in onboarding, dialogs and sheets.
- Skeletons use one native-driver opacity loop per block and stop under reduced motion.
- FlatList/SectionList props, pagination and clipping behavior are unchanged.
- Password cards remain memoized; the new strength meter adds four views.

## Copy

- Sentence case replaces decorative uppercase overlines.
- New IT/EN keys: note color names, export/import descriptions, logout/reset
  descriptions. Parity and placeholder tests stay green.
- `support@mikesoft.it` and the contact constants were not modified.

## Verification

- `bun run verify` passed: Prettier check, TypeScript, ESLint, 38 Jest suites / 268 tests
  (including the design-system contrast/responsive tests and IT/EN parity) and Expo
  Doctor 20/20.
- `bun x expo export --platform android` and `--platform ios` passed; the six IBM Plex
  files are present in both export asset sets.
- Web checks: the token focus ring is visible (`2px solid #2456D6`, offset 2px) and
  `prefers-reduced-motion: reduce` renders the app without entering animations.
- Large-text check at 1.3×: Home and Settings captured; all four tab labels complete,
  Settings rows grow and the DOM clipping check returned no clipped text.
- `git diff --check` passed after consolidating the IBM Plex OFL text into a single
  whitespace-clean `assets/fonts/OFL.txt`.
- Manual device checks still required: safe-area cutouts, keyboard avoidance, Dynamic
  Type at large scales and the physical keypad layout. The web target also cannot load
  the bundled Apache license asset (`expo-file-system` is unsupported on web); native
  builds load it as before.
