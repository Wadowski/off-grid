// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { AGENDA_SKELETON_ROWS } from "./constants.js";
import { agendaSkeletonBodyStyle, agendaSkeletonRowStyle, agendaSkeletonStyle } from "./styles.js";

export const AgendaSkeleton = () => (
  <SkeletonGroup testId="calendar-agenda-skeleton">
    <div style={agendaSkeletonStyle}>
      {AGENDA_SKELETON_ROWS.map((row) => (
        <div key={row} style={agendaSkeletonRowStyle}>
          <Skeleton variant="line" width="3rem" height="1rem" />
          <div style={agendaSkeletonBodyStyle}>
            <Skeleton variant="line" width="60%" height="1rem" />
            <Skeleton variant="line" width="35%" height="0.75rem" />
          </div>
          <Skeleton variant="circle" width="0.625rem" height="0.625rem" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
