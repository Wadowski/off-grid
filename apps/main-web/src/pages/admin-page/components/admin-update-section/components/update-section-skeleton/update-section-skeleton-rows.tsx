// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { adminRowMainStyle, adminRowStyle, adminRowTextStyle } from "../../../../styles.js";
import { adminActionsStyle } from "../../../../styles.js";

export const UpdateSectionSkeletonRows = () => (
  <>
    <div style={adminRowStyle(true)}>
      <div style={adminRowMainStyle}>
        <Skeleton variant="circle" width="2rem" height="2rem" />
        <div style={adminRowTextStyle}>
          <Skeleton variant="line" width="4rem" height="0.75rem" />
          <Skeleton variant="line" width="6rem" height="1rem" />
          <Skeleton variant="line" width="5rem" height="0.75rem" />
        </div>
      </div>
    </div>
    <div style={adminRowStyle(false)}>
      <div style={adminActionsStyle}>
        <Skeleton variant="block" width="5rem" height="2.25rem" />
        <Skeleton variant="block" width="5rem" height="2.25rem" />
      </div>
    </div>
    <div style={adminRowStyle(false)}>
      <Skeleton variant="line" width="40%" height="1rem" />
      <Skeleton variant="block" width="2.5rem" height="1.5rem" />
    </div>
  </>
);
