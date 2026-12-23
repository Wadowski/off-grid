// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useIsNarrow } from "../../media/use-is-narrow.js";
import { CalendarsPanel } from "../../pages/calendars-page/components/calendars-panel/calendars-panel.js";
import type { ShellContext } from "../../types.js";
import {
  calendarManagementEditorStyle,
  calendarManagementListStyle,
  calendarManagementStyle,
} from "./styles.js";

export const CalendarManagementLayout = () => {
  const context = useOutletContext<ShellContext>();
  const narrow = useIsNarrow();
  const { pathname } = useLocation();

  if (narrow) {
    return <Outlet key={pathname} context={context} />;
  }

  return (
    <div style={calendarManagementStyle}>
      <div style={calendarManagementListStyle}>
        <CalendarsPanel />
      </div>
      <div key={pathname} style={calendarManagementEditorStyle}>
        <Outlet context={context} />
      </div>
    </div>
  );
};
