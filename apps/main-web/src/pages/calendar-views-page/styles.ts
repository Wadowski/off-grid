// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewKind } from "@offgrid/contracts";
import { cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { PHONE_TAB_BAR_HEIGHT } from "../../constants.js";

const SHELL_SIDEBAR_WIDTH = "16rem";
const SHELL_PHONE_GUTTER = tokens.space[4];
const PAGE_GUTTER = tokens.space[2];
const NEW_EVENT_BAR_HEIGHT = "4.5rem";
const APP_HEADER_HEIGHT = "3.5rem";
const PHONE_PAGE_MARGIN = `calc(-1 * (${SHELL_PHONE_GUTTER} - ${PAGE_GUTTER}))`;

export const PAGE_CLASS = "og-calendar-views-page";
export const WEEK_STRIP_CLASS = "og-calendar-views-week-strip";

export const calendarViewsPageStyle = (phone: boolean, narrow: boolean): CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  boxSizing: "border-box",
  ...(narrow ? { gap: tokens.space[3], paddingBottom: NEW_EVENT_BAR_HEIGHT } : { height: "100%" }),
  ...(phone ? { marginLeft: PHONE_PAGE_MARGIN, marginRight: PHONE_PAGE_MARGIN } : {}),
});

export const calendarViewsFillSectionStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minHeight: 0,
};

const desktopBodyStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  flex: 1,
  minHeight: 0,
};

const desktopAgendaBodyStyle: CSSProperties = {
  ...desktopBodyStyle,
  overflowY: "auto",
  padding: `0 ${tokens.space[4]}`,
};

export const calendarViewBodyStyle = (narrow: boolean, view: CalendarViewKind): CSSProperties => ({
  viewTransitionName: "og-view",
  ...(narrow ? {} : view === "agenda" ? desktopAgendaBodyStyle : desktopBodyStyle),
});

export const calendarViewsDaySplitStyle: CSSProperties = {
  display: "flex",
  flex: 1,
  minHeight: 0,
};

export const calendarViewsDesktopHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[3],
  flexWrap: "wrap",
  minWidth: 0,
  padding: `${tokens.space[2]} ${tokens.space[4]}`,
  borderBottom: `1px solid ${cssVar("color-line")}`,
};

export const calendarViewsBleedStyle = (phone: boolean): CSSProperties | undefined =>
  phone ? { marginLeft: `-${PAGE_GUTTER}`, marginRight: `-${PAGE_GUTTER}` } : undefined;

export const calendarViewsFilterStyle: CSSProperties = {
  position: "relative",
  zIndex: 40,
};

export const calendarViewsWeekStripStyle = (narrow: boolean): CSSProperties =>
  narrow
    ? {
        position: "sticky",
        top: APP_HEADER_HEIGHT,
        zIndex: 30,
        background: cssVar("color-bg"),
        paddingBottom: tokens.space[3],
        marginBottom: `-${tokens.space[3]}`,
      }
    : { display: "none" };

export const calendarViewsHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  minWidth: 0,
};

export const calendarViewsTitleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: tokens.space[2],
  minWidth: 0,
};

export const calendarViewsTabsRowStyle: CSSProperties = {
  minWidth: 0,
};

export const calendarViewsDayCommandStyle: CSSProperties = {
  minWidth: 0,
};

export const calendarViewsFooterStyle = (phone: boolean): CSSProperties => ({
  position: "fixed",
  right: 0,
  left: phone ? 0 : SHELL_SIDEBAR_WIDTH,
  bottom: phone
    ? `calc(${PHONE_TAB_BAR_HEIGHT} + env(safe-area-inset-bottom))`
    : "env(safe-area-inset-bottom)",
  zIndex: 40,
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  boxSizing: "border-box",
  height: NEW_EVENT_BAR_HEIGHT,
  padding: `0 ${tokens.space[4]}`,
  pointerEvents: "none",
});

export const calendarViewsFooterButtonStyle: CSSProperties = {
  pointerEvents: "auto",
  display: "grid",
  width: "3.5rem",
  height: "3.5rem",
  borderRadius: cssVar("radius-lg"),
  boxShadow: cssVar("elevation-2"),
};

export const calendarViewsStatusStyle: CSSProperties = {
  padding: tokens.space[3],
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: tokens.space[2],
};
