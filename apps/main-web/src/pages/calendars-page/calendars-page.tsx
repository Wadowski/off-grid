// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { useIsCompact } from "../../media/use-is-compact.js";
import { CalendarsPanel } from "./components/calendars-panel/calendars-panel.js";

export const CalendarsPage = () => {
  const compact = useIsCompact();

  if (!compact) {
    return <Text variant="body" textId="calendar.calendars.chooseOne" />;
  }

  return (
    <PageColumn>
      <CalendarsPanel />
    </PageColumn>
  );
};
