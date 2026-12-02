// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { settingsDeviceListStyle, settingsDeviceRowStyle } from "../../styles.js";
import { DEVICE_ROW_SKELETON_ROWS } from "./constants.js";
import { deviceRowSkeletonTextStyle } from "./styles.js";

export const DevicesListSkeleton = () => (
  <SkeletonGroup testId="settings-devices-skeleton">
    <ul style={settingsDeviceListStyle}>
      {DEVICE_ROW_SKELETON_ROWS.map((row) => (
        <li key={row} style={settingsDeviceRowStyle}>
          <div style={deviceRowSkeletonTextStyle}>
            <Skeleton variant="line" width="50%" height="1rem" />
            <Skeleton variant="line" width="35%" height="0.75rem" />
          </div>
          <Skeleton variant="block" width="5rem" height="2.5rem" />
        </li>
      ))}
    </ul>
  </SkeletonGroup>
);
