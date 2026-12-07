// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { FOLDER_LOADING_PLACEHOLDER_COUNT } from "./constants.js";
import { LoadingPlaceholder } from "./components/loading-placeholder/loading-placeholder.js";
import { folderContentsStyle } from "../folder-contents/styles.js";
import { folderLoadingStyleFor, loadingTableHeaderStyle } from "./styles.js";
import type { FolderLoadingProps } from "./types.js";

export const FolderLoading = ({ layout }: FolderLoadingProps) => (
  <SkeletonGroup testId="files-folder-loading">
    <div style={folderContentsStyle}>
      <div aria-hidden="true" />
      <div style={folderLoadingStyleFor(layout)}>
        {layout === "table" ? <div aria-hidden="true" style={loadingTableHeaderStyle} /> : null}
        {Array.from({ length: FOLDER_LOADING_PLACEHOLDER_COUNT[layout] }, (_, index) => (
          <LoadingPlaceholder key={index} layout={layout} />
        ))}
      </div>
    </div>
  </SkeletonGroup>
);
