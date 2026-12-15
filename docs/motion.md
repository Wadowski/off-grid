# Motion

Motion in Offgrid is a set of design tokens in `packages/ui`, not a library. Every animated element reads its duration and easing from the tokens, and reduced motion is handled once, globally. Decision and trade-offs: [ADR 0045](adr/0045-motion-tokens-and-reduced-motion.md).

## Tokens

| Token                          | Value                      | Use for                                                                            |
| ------------------------------ | -------------------------- | ---------------------------------------------------------------------------------- |
| `--og-motion-duration-instant` | 75ms                       | Press and hover feedback, and state flips with no travel                           |
| `--og-motion-duration-fast`    | 150ms                      | Small controls: switch, switch thumb, progress fill, checkbox, chips               |
| `--og-motion-duration-base`    | 200ms                      | Menus, popovers and tooltips                                                       |
| `--og-motion-duration-slow`    | 300ms                      | Dialogs, sheets, larger surface changes, the file drop zone and the skeleton pulse |
| `--og-motion-ease-standard`    | ease-in-out                | A state changing in place                                                          |
| `--og-motion-ease-enter`       | cubic-bezier(0, 0, 0.2, 1) | Something appearing (decelerates into place)                                       |
| `--og-motion-ease-exit`        | cubic-bezier(0.4, 0, 1, 1) | Something leaving (accelerates away)                                               |

Use them in styles as `transition: ... ${cssVar("motion-duration-fast")} ${cssVar("motion-ease-standard")}`. Do not write a literal `ms` or `s` duration in a `transition` or `animation`; `pnpm check:rules` flags it. The token files and tests are the only exceptions.

## Reduced motion

`tokensStylesheet` has one `prefers-reduced-motion: reduce` rule. Under it:

- every duration token becomes `0.01ms`;
- `animation-duration` and `transition-duration` are capped at the instant token with `!important`;
- `animation-iteration-count` is `1` with `!important`, so loops run once and stop;
- `scroll-behavior` is `auto`.

Components do not opt out and do not add their own reduced-motion queries or hooks. Motion is never the only way to convey state: the end state must read correctly with motion off.

## Testing motion

End-to-end scenarios run with `prefers-reduced-motion: reduce` by default. The fixture in `e2e/support/fixtures.ts` sets the preference from the scenario's tags. A scenario or feature tagged `@motion` runs with `no-preference` instead, and only those scenarios assert animation timing (durations, iteration counts, computed transitions). Keep motion checks behind `@motion` so the rest of the suite does not wait on animation.

`pnpm check:rules` keeps motion in the token layer on changed lines:

- no literal `transition` or `animation` duration (`ms` or `s`) outside `tokens.ts` and `tokens-stylesheet.ts`;
- no `cubic-bezier(` or `steps(` easing in a `transition` or `animation` outside those token files; use the `--og-motion-ease-*` tokens;
- no `@keyframes` outside `packages/ui/src/tokens-stylesheet.ts`.

The duration rule reads the line that holds `transition` or `animation`; a duration on a continuation line is not caught.

## Dialogs

Every `Dialog` fades and scales in and out with the `slow` token: the panel scales from 0.96 to 1 and the backdrop fades (and its blur grows), using `enter` on open and `exit` on close. The rules live in `tokensStylesheet`, behind `@supports (transition-behavior: allow-discrete)`, so browsers without it open and close instantly.

A click on the backdrop closes a `Dialog` like its close control. A dialog with unsaved input shows a discard confirmation first, and the backdrop, Escape and sheet drag-close all go through the same request.

Closing is deferred in JavaScript, not in CSS. The native dialog closes at once, so focus returns and the page is released immediately. `Dialog` calls `onClose` after the exit has played, or after the `slow` duration plus a margin if `transitionend` never fires, and calls it once. Reduced motion and browsers without the exit transition call `onClose` at once. Decision and trade-offs: [ADR 0047](adr/0047-deferred-dialog-close-for-exit-motion.md).

## Sheets

On a phone (below 640px) the new event, delete confirmation and notifications dialogs are sheets. A sheet is a `Dialog` with `placement="sheet"`. It is anchored to the bottom edge, full width, with rounded top corners (`radius-lg`) and an elevation-2 surface. It slides up on open and down on close with the `slow` token, `enter` on open and `exit` on close. Its closed state moves it 100% down and its open state at rest; the opacity stays at 1. The same rules sit behind `@supports (transition-behavior: allow-discrete)`, and reduced motion removes the slide through the global rule.

Dragging the handle at the top of a sheet closes it when the drag passes 30% of the sheet height, or when a flick passes the velocity threshold over at least 10% of the height. A shorter drag snaps back. A pending confirmation prevents the drag close the same way it prevents Escape. The handle is decorative (`aria-hidden`, not focusable) and has a 44px hit area. Escape, the close control and the backdrop keep working. At 640px and wider the class has no effect and the dialog is centred. Decision: [ADR 0050](adr/0050-mobile-bottom-sheet-dialogs.md).

## Menus and floating panels

A `Menu` panel fades and scales in and out with the `base` token: it scales from 0.96 to 1, using `enter` on open and `exit` on close. The transform origin is the corner nearest its trigger: `top right` when the panel opens below the trigger, `bottom right` when it flips above. The panel is always mounted, so closing is CSS only: the popover hides at once, `aria-expanded` flips and focus returns to the trigger without waiting for the exit.

A `FloatingPanel` fades and scales in on mount with the `base` token from its corner: `bottom right` for a `corner` panel and `bottom center` for a `sheet`. The panel takes an `open` prop (default `true`). When `open` turns false, the panel keeps its content while the exit plays, then unmounts. Focus moves to `main` as the exit starts if focus was inside. Callers that unmount the panel themselves keep working unchanged. The upload queue panel passes `open` (see Upload queue below), so its exit plays when the last upload is cleared. The deferred unmount reuses the dialog mechanism from [ADR 0047](adr/0047-deferred-dialog-close-for-exit-motion.md): the generic helpers live in `packages/ui/src/exit-motion/`, shared by `Dialog` and `FloatingPanel`, and no copy is kept. Under reduced motion or with no exit duration, the panel unmounts at once. No new ADR was written for this extension.

## Upload queue

The upload queue panel (`UploadQueuePanel`) and its rows use the same tokens. The rules live in `tokensStylesheet` under the `og-upload-*` and `og-floating-panel` selectors, and components set only `className` and `data-state`.

- Panel exit: the panel stays mounted with its last rows and summary while it fades and scales out (`base`, `exit`). Its `open` prop is `items.length > 0`, and the rows shown during the exit are the last non-empty list.
- Panel shape: the card and pill shapes change `border-radius` with `base` and `standard`, next to the existing `opacity` and `transform` transitions.
- Collapse and expand: the panel body is a CSS grid whose rows animate from `1fr` to `0fr` with `base` and `standard`. Its inner element has `min-height: 0` and `overflow: hidden`. Its `visibility` animates with the same duration, so the body stays visible until the collapse ends and is hidden from assistive technology and the tab order after it. Its `inert` state is set at once, and `aria-controls` always points at it. This animates the floating panel's own height, not a list of rows, which is the one deliberate exception to the layout rule above.
- Row enter: a new row fades in and moves up 0.5rem with `base` and `enter`. Row exit (dismiss, clear finished) sets `data-state="closed"`, which fades it out with `base` and `exit`; the row is removed when that transition ends, or after the duration plus a margin if `transitionend` never fires. Siblings move up when a row is removed. Rows never animate height, width or margin.
- Status: a row's status (uploaded, failed, uploading, waiting) fades in with `fast` and `enter` each time its status changes. Text content is not animated, only its container.
- Progress: the fill animates its width and its colour with `fast` and `standard`. A finished row keeps a full bar in `color-good`; a failed row's bar returns to 0 in the accent colour.
- Reduced motion needs no code: the global rule makes every state change instant, and the removal does not wait.
- The helpers that defer a removal (`scheduleDeferredClose` and `readExitDurationMs`) come from `packages/ui/src/exit-motion/` and are exported from the `ui` index, as for `FloatingPanel`. The row exit reuses them and keeps no copy. The decision to animate rows with CSS and no motion library follows ADR 0045. No new ADR was written.

## List items

A list item added after the list first rendered fades and rises in with `base` and `enter` (`og-list-item[data-state="entering"]`). An item that is removed stays in the DOM as an inert, `aria-hidden` ghost (`data-state="leaving"`) while it fades out and collapses its height over `base` with `exit`, then unmounts. The data changes at once. Focus moves to the next item, or the previous one when the removed item was last, so focus never lands on `body`. Ids present on the first render never animate, so the first paint and a view toggle stay still. Skeletons cross-fade into content in `AsyncResourceView` and the guest lists, with both layers over `base`. The helpers live in `packages/ui/src/list-item/`, `packages/ui/src/exit-motion/` and `packages/ui/src/cross-fade/`. Table rows and reminder rows use the same enter and exit as a fade only, with no height collapse and no translate, and they keep focus on removal ([ADR 0052](adr/0052-list-item-enter-exit-and-skeleton-cross-fade.md)).

## Toasts

A `Toast` slides and fades in with the `base` token and the `enter` easing, and slides and fades out with `base` and the `exit` easing (`.og-toast` in `tokens-stylesheet.ts`). The slide distance is the `--og-toast-slide` variable set by `ToastRegion`: it rises from below on the desktop corner and falls from above on the phone's top placement. The exiting toast keeps its box until it unmounts, so the stack never animates its layout. The exit reuses the same deferred unmount as `FloatingPanel` (`exit-motion/`), and an evicted toast plays its exit before it is removed.

| Tone      | Icon           | Colour token   | Auto-dismiss               |
| --------- | -------------- | -------------- | -------------------------- |
| `success` | `check_circle` | `color-good`   | 5 s, or 8 s with an action |
| `info`    | `info`         | `color-accent` | 5 s, or 8 s with an action |
| `error`   | `error`        | `color-danger` | 8 s                        |

- The timer pauses while the pointer is over a toast or focus is inside it, and resumes with the time that was left when both leave.
- At most three toasts are open; a fourth closes the oldest.
- Success and info toasts sit in a polite `role="status"` region, error toasts in a `role="alert"` region. Both regions exist before the first toast.
- The durations are JavaScript timer values, not CSS durations, so they are kept in `apps/main-web/src/toasts/constants.ts`.
- Toasts do not animate their layout, text or focus ring, and reduced motion is handled only by the global rule.
- Toasts are placed fixed at the bottom left on the desktop and below the app header on a phone. They sit in the ordinary fixed layer, not the top layer, so a toast raised while a modal dialog is open is hidden behind it. No first use fires during a dialog.

## Route transitions

Page changes use the View Transitions API through React Router's `viewTransition` option. Sibling pages (settings sub-pages) fade with `base`. Calendar view switches no longer fade the whole page; they fade only the view body (see View switches). Drill-down pages (opening a folder or file, the breadcrumb and back links up) slide with `slow`: forward slides in from the right and back slides in from the left, with a 2rem travel and the `enter` and `exit` easings. Only `.og-shell-main` animates. The header and sidebar stay still, and top-level sidebar navigation swaps the main area instantly; the sidebar indicator moves in place (see Navigation). Browser back and forward restore scroll without a slide. Under reduced motion, the global block caps every view transition duration at `instant`. Decision: [ADR 0048](adr/0048-route-transitions-with-view-transitions-api.md).

## View switches

Switches inside a page move only the content that changes. The named element `og-view` is the view body: the Files folder contents (list and grid) and the calendar view body (agenda, day, week and month). The header, breadcrumbs, view tabs, view toggle and date navigator stay still, because `og-main` has `animation: none` during these transitions.

- Switching the Files list and grid, and switching the calendar view, cross-fade `og-view` with `base` and the `standard` easing (`view-fade`). The Files toggle runs the change through `runViewTransition` (`apps/main-web/src/route-transitions/run-view-transition.ts`) because it is local state, not a route. The calendar view switch is a route change with the same kind.
- Calendar date steps slide `og-view` in the direction of travel with `base`, `exit` for the leaving content and `enter` for the arriving content, over a 2rem travel: `date-next` leaves to the left and enters from the right, and `date-previous` does the opposite. The direction comes from one pure function, `motionKindForDateChange`, which compares the current and next dates. The same date has no transition at all. This applies to Previous and Next, Today and the week strip. Month cell selection on the phone stays instant.
- Browsers without `document.startViewTransition` change the view or the date at once, with no error.
- Reduced motion needs no code: the global rule caps the duration of every view transition at `instant`.

Decision: [ADR 0051](adr/0051-in-page-view-transitions.md).

## Segmented thumb

`SegmentedControl` draws one decorative thumb (`.og-segmented-thumb`, `aria-hidden`, no pointer events) under the selected option. It is used by the calendar view tabs, the file details tabs and the Files list and grid toggle. The thumb moves with `transform` and the `base` token and the `standard` easing. Its position comes from two custom properties that React sets on the control, `--og-segment-index` and `--og-segment-count`, so nothing is measured in JavaScript. Options keep equal width, and the selected option changes its label colour only. The selected state is still conveyed by `aria-pressed`, not by the thumb. Compact controls (`size="compact"`) hold square icon options, such as the Files toggle.

## Controls

Buttons, fields and selection controls use `--og-motion-*` tokens only. Motion is
short and calm, and nothing is essential to meaning.

- Buttons ease their hover overlay and press scale (instant). A button in the
  `loading` state shows a spinner that turns once every three slow durations, and
  its label fades out without changing the button's size. The `saved` state fades
  a check mark in. The caller decides when `saved` returns to `idle`.
- A loading button ignores clicks, sets `aria-busy` and `aria-disabled`, and stays
  focusable. Its state is announced through a polite status region that is always
  mounted.
- Checkboxes and radio buttons scale their mark in and out (fast). Their press
  scales slightly (instant).
- A select's chevron turns when the field is focused, and a multi-select's chevron
  turns while its group is open (base). Multi-select option rows and chips ease
  their background (fast).
- A text field or textarea eases its focus highlight (fast) and shakes once
  (base) when an error appears. The shake is a single translation and is removed
  by the reduced-motion rule.
- Tags and filter chips ease colour changes (fast).

## Navigation

The active destination in the desktop sidebar (`app-nav`) and in the phone bottom bar (`mobile-tab-bar`) is marked by one decorative indicator per nav, rendered with `aria-hidden` and no pointer events. The active item keeps `aria-current="page"`, so the state never relies on motion.

- Sidebar: an accent block (`color-accent`, `radius-md`, the same 1px shadow as before) moves vertically to the active item with `transform` and the `base` token and the `standard` easing. Item text turns `accent-fg`. The indicator sits behind the items.
- Phone tab bar: a 2px bar in `color-primary` with `radius-full` sits at the top of the active tab and moves horizontally with `transform`, `base` and `standard`.
- Position comes from React as two custom properties, `--og-nav-index` (the active item's position among all items, counting disabled ones) and `--og-nav-count`. Geometry is pure CSS, so nothing is measured in JavaScript. Items in a nav must keep equal height and a single gap; a two-line label or a badge on a nav item breaks the geometry and needs a new design.
- No active item (for example `/settings` or `/apps` in the sidebar, or a calendar route on the phone) fades the indicator out with `opacity` and the `fast` token. It stays at its last position so it fades back in where it was.
- Hover and `:focus-visible` on a nav or tab item change colour only, transitioning with the `instant` token. Press (`:active`) scales the item to 0.97 with `transform` and the `instant` token. The focus ring stays instant and is not animated.
- Disabled sidebar items get no hover, focus or press motion.
- Reduced motion needs no code: the global rule makes the indicator jump to its new place.
- The header bell badge fades in (`opacity` only, `fast` and `enter`) each time its count changes. The sidebar, the app nav and the tab bar get no badges.

## What does not animate

- Layout properties that cause reflow in lists and tables (for example the width or height of a table row). Two exceptions: the upload queue body animates its panel height, and a leaving list item collapses its height so its siblings move up ([ADR 0052](adr/0052-list-item-enter-exit-and-skeleton-cross-fade.md)). Table rows and reminder rows fade only and never collapse.
- Text content.
- Focus rings. The keyboard focus outline is drawn instantly. Only the field
  highlight (background and focus shadow of a text field or select) eases in.
- Anything essential to meaning.
- Looping decorative motion, except the skeleton pulse.
- The first paint of data in a table or list.

## Skeleton pulse

The skeleton pulse loop moved from 1.5s to the `slow` token (300ms), approved as decision D1 in [ADR 0045](adr/0045-motion-tokens-and-reduced-motion.md). It is about five times faster than before and looks busier. This is the only visible change in normal-motion mode. If it looks wrong in review, the fix is a follow-up decision, not a literal duration.

## Skeleton

`Skeleton` is a decorative placeholder shape. `SkeletonGroup` wraps shapes while content loads.

- Variants: `line` (text line, default `100%` x `0.875rem`), `block` (default `100%` x `4rem`), `circle` (`1.25rem` square), `avatar` (`2.5rem` square, same as `Avatar`). The default variant is `block`.
- `width` and `height` override the variant defaults. Pass the size of the loaded content so the layout does not shift when content arrives.
- The shape pulses with the `og-pulse` class (the `slow` and `standard` motion tokens). Reduced motion is handled only by the global rule.
- Colour is `color-surface-high` in both themes.
- `SkeletonGroup` renders `role="status"` with `aria-busy="true"`, hides its shapes from assistive technology, and holds one visually hidden "Loading…" label from the catalog key `skeleton.loading`. Its default test id is `skeleton-group`; pass `testId` to override it.

The Calendar loaders are one `SkeletonGroup` each, with a stable test id, and each mirrors the real layout with the same shared size constants so the content does not move when it arrives:

- Views page (`calendar-views-page/components/`): `calendar-agenda-skeleton` (event cards), `calendar-day-skeleton` (hour gutter and event blocks on the day timeline grid), `calendar-week-skeleton` (week grid, phone and desktop sizes) and `calendar-month-skeleton` (month grid, phone and desktop). `calendar-view-skeleton` picks one by view and width.
- Calendars page and edit-calendar page: `CalendarListSkeleton` (in `calendars/components/calendar-list-skeleton/`), test id `calendars-skeleton` (calendar rows).
- Event details, modal and page: `event-details-skeleton` (title, date and time, location and guests cards).
- Guests and guest pickers: `GuestsSkeleton` (avatar rows with a line each, in `calendar-events/guests/components/guests-skeleton/`) is reused with a different `testId` prop per screen: `guests-skeleton` (guests section), `family-members-skeleton` (family members section), `guest-candidates-skeleton` (guest field candidates) and `event-calendars-skeleton` (event details body, while the calendar list loads).

The Files loaders follow the same rule: one `SkeletonGroup` per loader, a stable test id, and the sizes come from the shared file layout constants in `packages/ui/src/constants.ts` (`FILE_ROW_HEIGHT`, `FILE_CARD_MIN_WIDTH`, `FILE_CARD_MEDIA_MIN_HEIGHT`, `FILE_GRID_TEMPLATE_COLUMNS`, the table columns) that the real rows, cards and grid also use:

- Folder list (`pages/files-page/components/folder-loading/`): `files-folder-loading`, with table rows (`FILE_ROW_HEIGHT`, the table column widths), grid cards (the card minimum width, media height and grid template) and phone rows. Six table rows, eight cards and six phone rows.
- Breadcrumbs (`pages/files-page/components/breadcrumbs-skeleton/`): `files-breadcrumbs-skeleton`, shown while the path loads without crumbs.
- Drive switcher (`layouts/files-layout/components/drive-switcher/components/drive-switcher-skeleton/`): `drive-switcher-skeleton`, and the drives page on a phone uses it too. The phone drive control shows `drive-control-skeleton`, a line the width of the drive name.
- Trash (`pages/files-trash-page/components/trash-skeleton/`): `trash-skeleton`, table rows on desktop and phone rows on a phone.
- File details page (`pages/file-details-page/components/file-details-skeleton/`): `file-details-skeleton` (summary, actions, tabs, properties, access and versions blocks). The access, activity and versions sections of the details page use `file-access-skeleton`, `file-activity-skeleton` and `file-versions-skeleton` inside their existing cards, so their headings stay. The Links tab uses `file-links-skeleton`.
- File details panel (`pages/files-page/components/file-details-panel/components/file-details-panel-skeleton/`): `file-details-panel-skeleton`.
- Preview dialog (`files/components/file-actions/components/file-preview-dialog/components/file-preview-body/components/preview-skeleton/`): `file-preview-skeleton`, one block of fixed height for both images and PDFs.
- Move dialog folder picker (`files/components/move-dialog/components/folder-picker/components/move-folders-skeleton/`): `move-folders-skeleton`, four folder lines.

The Files screens hold their skeletons with `useMinimumSkeletonTime` or `AsyncResourceView`, so each skeleton stays for at least the minimum above. Their error, empty and not-found texts are unchanged.

The Families, Settings and Admin loaders follow the same rule: one `SkeletonGroup` per loading region, a stable test id, and sizes taken from the real layout:

- Family list (`lists/family-space-list/components/family-space-list-skeleton/`): `family-spaces-skeleton` (card grid).
- Family manager (`pages/family-manager-page/components/family-manager-actions-skeleton/` and `lists/family-member-list/components/family-member-list-skeleton/`): `family-manager-actions-skeleton` (Manage and Invite buttons while the families list loads) and `family-members-skeleton` (member rows while the members load).
- Devices (`pages/settings-devices-page/components/devices-list-skeleton/`): `settings-devices-skeleton` (device rows).
- Settings version row (`pages/settings-page/components/settings-version-skeleton/`): `settings-version-skeleton` (one caption-height line).
- Admin page (`pages/admin-page/components/admin-page-skeleton/`): `admin-skeleton`, which holds the registration, people, mail and update sections. The update section alone shows `admin-update-skeleton` while its status loads.
- Admin email (`pages/admin-email-page/components/`): `admin-email-status-skeleton` (status card) and `admin-email-skeleton` (form with the real field labels and skeleton inputs and buttons while the mail settings load).

The Notifications loaders show notification rows while the inbox loads with no items. One `NotificationsListSkeleton` (`notifications/notifications-list-skeleton/`, test id `notifications-skeleton`) is used on all three surfaces and each row is `NotificationRowSkeleton` (`notifications/notification-row-skeleton/`, test id `notification-row-skeleton`), sized from the same tokens as the real card: the page shows three full-density rows under a day heading line, and the popover and the modal show five compact rows, the same limit as the popover. The page body and the surface list hold it through `AsyncResourceView`. The loading text is gone; the empty and error states are unchanged.

## Minimum skeleton time

Every Calendar skeleton holds for at least the `motion.skeletonMinimum` token (150ms, a JavaScript-readable value in `tokens.ts`) once it has appeared. This prevents a skeleton that flashes for a few milliseconds. Two mechanisms apply it:

- `AsyncResourceView` (in `apps/main-web/src/async-resource/`) shows its skeleton while a resource loads. The calendars and views screens use it.
- The Families, Settings and Admin screens use `AsyncResourceView` as well. Their failed states show the existing error text with a "Try again" button (`AsyncResourceFailed`) that reloads the screen. Screens with two resources combine them with `combineAsyncStatuses` so one view covers the region.
- Screens whose error or not-found markup differs from `AsyncResourceView` call `useMinimumSkeletonTime(status)` directly and branch on the returned status: the event details modal and page, the event details body, the guests and family members sections, the guest candidates field and the edit-calendar page. Their error, empty and not-found texts stay as they were.

- A load that ends after the minimum shows its content at once, with no extra delay.
- A load that ends earlier is held until the minimum has elapsed, then shows its result (ready or failed).
- A retry (failed to loading) shows the skeleton again and applies the minimum again.
- A resource that starts ready never shows a skeleton.
- A load that fails early keeps the skeleton until the minimum has elapsed, so a failure does not flash the skeleton away either.

This is a display-timing rule for state changes, not an animation. The hook `useMinimumSkeletonTime` sets no transition, duration or easing, and the skeleton pulse still reads its duration from the motion tokens. It is recorded only here, not in an ADR. Reviewers who read `.claude/rules/motion.md` should treat it as state display, not a motion helper.
