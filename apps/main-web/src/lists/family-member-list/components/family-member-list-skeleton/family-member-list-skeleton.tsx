// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { familyMemberListStyle } from "../../styles.js";
import { familyMemberIdentityStyle, familyMemberRowStyle } from "../family-member-row/styles.js";
import { FAMILY_MEMBER_SKELETON_ROWS } from "./constants.js";
import { familyMemberSkeletonNameStyle } from "./styles.js";

export const FamilyMemberListSkeleton = () => (
  <SkeletonGroup testId="family-members-skeleton">
    <div style={familyMemberListStyle}>
      {FAMILY_MEMBER_SKELETON_ROWS.map((row) => (
        <div key={row} style={familyMemberRowStyle}>
          <div style={familyMemberIdentityStyle}>
            <Skeleton variant="avatar" />
            <div style={familyMemberSkeletonNameStyle}>
              <Skeleton variant="line" width="40%" height="1rem" />
            </div>
          </div>
          <Skeleton variant="block" width="4rem" height="1.5rem" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
