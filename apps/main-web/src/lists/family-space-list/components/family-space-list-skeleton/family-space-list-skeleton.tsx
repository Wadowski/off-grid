// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { familySpaceGridStyle } from "../../styles.js";
import { FAMILY_SPACE_SKELETON_CARDS } from "./constants.js";
import {
  familySpaceSkeletonCardStyle,
  familySpaceSkeletonFooterStyle,
  familySpaceSkeletonHeaderStyle,
  familySpaceSkeletonIdentityStyle,
  familySpaceSkeletonTextStyle,
} from "./styles.js";

export const FamilySpaceListSkeleton = () => (
  <SkeletonGroup testId="family-spaces-skeleton">
    <div style={familySpaceGridStyle}>
      {FAMILY_SPACE_SKELETON_CARDS.map((card) => (
        <div key={card} style={familySpaceSkeletonCardStyle}>
          <div style={familySpaceSkeletonHeaderStyle}>
            <div style={familySpaceSkeletonIdentityStyle}>
              <Skeleton variant="block" width="2.5rem" height="2.5rem" />
              <div style={familySpaceSkeletonTextStyle}>
                <Skeleton variant="line" width="60%" height="1rem" />
                <Skeleton variant="line" width="35%" height="0.75rem" />
              </div>
            </div>
            <Skeleton variant="line" width="3.5rem" height="0.75rem" />
          </div>
          <div style={familySpaceSkeletonFooterStyle}>
            <Skeleton variant="line" width="4rem" height="1rem" />
            <Skeleton variant="line" width="3rem" height="1rem" />
          </div>
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
