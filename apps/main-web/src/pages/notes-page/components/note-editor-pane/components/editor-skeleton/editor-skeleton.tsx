// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import { editorSkeletonStyle } from "./styles.js";

const BODY_LINE_WIDTHS = ["100%", "96%", "88%", "100%", "72%", "60%"];

export const EditorSkeleton = () => (
  <div style={editorSkeletonStyle} data-testid="editor-skeleton">
    <Skeleton variant="line" width="40%" />
    <Skeleton variant="block" height="2.5rem" width="70%" />
    {BODY_LINE_WIDTHS.map((width) => (
      <Skeleton key={width} variant="line" width={width} />
    ))}
  </div>
);
