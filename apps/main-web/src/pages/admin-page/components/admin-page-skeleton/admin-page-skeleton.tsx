// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { settingsSubpageContentStyle } from "../../../../layouts/settings-subpage/styles.js";
import { linkRowStyle } from "../../../settings-page/components/settings-link-row/styles.js";
import {
  adminRowMainStyle,
  adminRowStyle,
  adminRowTextStyle,
  adminActionsStyle,
  adminChipRowStyle,
} from "../../styles.js";
import { UpdateSectionSkeletonRows } from "../admin-update-section/components/update-section-skeleton/update-section-skeleton-rows.js";
import { AdminSectionSkeleton } from "../admin-section-skeleton/admin-section-skeleton.js";
import { ADMIN_PERSON_SKELETON_ROWS } from "./constants.js";

export const AdminPageSkeleton = () => (
  <SkeletonGroup testId="admin-skeleton">
    <div style={settingsSubpageContentStyle}>
      <AdminSectionSkeleton>
        <div style={adminRowStyle(true)}>
          <div style={adminRowMainStyle}>
            <Skeleton variant="circle" width="2rem" height="2rem" />
            <Skeleton variant="line" width="50%" height="1rem" />
          </div>
          <Skeleton variant="block" width="2.5rem" height="1.5rem" />
        </div>
      </AdminSectionSkeleton>
      <AdminSectionSkeleton>
        {ADMIN_PERSON_SKELETON_ROWS.map((row) => (
          <div key={row} style={adminRowStyle(row === 0)}>
            <div style={adminRowMainStyle}>
              <Skeleton variant="avatar" />
              <div style={adminRowTextStyle}>
                <Skeleton variant="line" width="50%" height="1rem" />
                <Skeleton variant="line" width="35%" height="0.75rem" />
                <div style={adminChipRowStyle}>
                  <Skeleton variant="block" width="3rem" height="1rem" />
                  <Skeleton variant="block" width="4rem" height="1rem" />
                </div>
              </div>
            </div>
            <div style={adminActionsStyle}>
              <Skeleton variant="block" width="4.5rem" height="2rem" />
            </div>
          </div>
        ))}
      </AdminSectionSkeleton>
      <AdminSectionSkeleton>
        <div style={linkRowStyle(true)}>
          <div style={adminRowMainStyle}>
            <Skeleton variant="circle" width="2rem" height="2rem" />
            <div style={adminRowTextStyle}>
              <Skeleton variant="line" width="40%" height="1rem" />
              <Skeleton variant="line" width="70%" height="0.75rem" />
            </div>
          </div>
          <Skeleton variant="line" width="0.75rem" height="0.75rem" />
        </div>
      </AdminSectionSkeleton>
      <AdminSectionSkeleton>
        <UpdateSectionSkeletonRows />
      </AdminSectionSkeleton>
    </div>
  </SkeletonGroup>
);
