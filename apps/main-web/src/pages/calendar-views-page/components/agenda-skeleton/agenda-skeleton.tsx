// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { agendaListStyle } from "../agenda-event-list/styles.js";
import {
  agendaCardStyle,
  agendaRowStyle,
  agendaTimeColumnStyle,
} from "../agenda-event-card/styles.js";
import { AGENDA_SKELETON_ROWS } from "./constants.js";
import { agendaSkeletonBodyStyle } from "./styles.js";

export const AgendaSkeleton = () => (
  <SkeletonGroup testId="calendar-agenda-skeleton">
    <ul style={agendaListStyle}>
      {AGENDA_SKELETON_ROWS.map((row) => (
        <li key={row} style={agendaRowStyle}>
          <div style={agendaTimeColumnStyle}>
            <Skeleton variant="line" width="3rem" height="1rem" />
          </div>
          <div style={agendaCardStyle}>
            <div style={agendaSkeletonBodyStyle}>
              <Skeleton variant="line" width="60%" height="1rem" />
              <Skeleton variant="line" width="35%" height="0.75rem" />
            </div>
            <Skeleton variant="circle" width="0.625rem" height="0.625rem" />
          </div>
        </li>
      ))}
    </ul>
  </SkeletonGroup>
);
