# 0064. Date steps change the calendar in place, with no view transition

- **Status:** Accepted

## Context

[ADR 0051](0051-in-page-view-transitions.md) made calendar date steps (Previous, Next, Today and the week strip) slide the view body with the route motion kinds `date-next` and `date-previous`. In use, a date step moves many things at once: the body slides, the timeline is swapped for the loading skeleton and back because the hook sets its status to loading on every date change, and the day timeline scrolls to the first event again. People see this as a twitch ([OG-320](https://linear.app/offgridos/issue/OG-320)). The View Transitions API also snapshots the page before the new day's events arrive, so the slide cannot carry the data swap well.

## Decision

We will:

- stop animating date steps. A date step is an instant swap with no slide, no fade and no skeleton cross-fade. The date is selected without a route motion and without `viewTransition`;
- keep the previous response on screen while the next date loads. `useCalendarView` shows the loading state only on first load and when the view changes. A date change or a retry on an already loaded view refetches in the background, keeps the status `ready`, and replaces the days when the new response arrives. A slower earlier response never overwrites a newer one, and a failed refetch sets the failed state as before;
- let the day timeline scroll to the first event only when the scroll target changes (first mount, narrow layout change, or a different earliest event time), and keep the scroll position otherwise;
- remove the `date-next` and `date-previous` kinds from `RouteMotionKind`, their rules from `tokensStylesheet`, and the `motionKindForDateChange` function.

The view switch keeps `view-fade` and the Files toggle keeps its transition, as ADR 0051 decided.

Rejected alternatives:

- A short opacity fade-in on date steps: data arrives after any transition snapshot, so it needs a keyed wrapper and one more CSS rule for little gain; the issue asks to remove most animation.
- Keeping the skeleton and only removing the slide: the timeline height still changes twice per step.
- Dimming the previous day while loading: adds an animation the issue asks to remove.

## Consequences

- The previous day may show under the new date label for a short time while events load. Navigation stays enabled and the label updates at once.
- ADR 0051 is not edited except for its status. Its view-switch and Files decisions stay in force; its `date-next`, `date-previous` and `motionKindForDateChange` decisions are superseded.
- `docs/motion.md` drops the date-step slide.
- Rollback: revert the change. No data, API or schema change.
