// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton, SkeletonGroup } from "@offgrid/ui";
import { NOTES_LIST_SKELETON_COUNT } from "../../../../../../notes/constants.js";
import { notesListSkeletonCardStyle, notesListSkeletonListStyle } from "./styles.js";

export const NotesListSkeleton = () => (
  <SkeletonGroup testId="notes-list-skeleton">
    <div style={notesListSkeletonListStyle}>
      {Array.from({ length: NOTES_LIST_SKELETON_COUNT }, (_, index) => (
        <div key={index} style={notesListSkeletonCardStyle}>
          <Skeleton variant="line" width="40%" />
          <Skeleton variant="line" width="80%" height="1rem" />
          <Skeleton variant="line" width="100%" />
        </div>
      ))}
    </div>
  </SkeletonGroup>
);
