// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { FileDetailsPanelSkeleton } from "../file-details-panel-skeleton/file-details-panel-skeleton.js";
import { fileDetailsPanelStatusStyle } from "./styles.js";
import type { FileDetailsPanelStatusProps } from "./types.js";

export const FileDetailsPanelStatus = (props: FileDetailsPanelStatusProps) => {
  if (props.kind === "loading") {
    return <FileDetailsPanelSkeleton />;
  }
  return (
    <div style={fileDetailsPanelStatusStyle}>
      <Text
        variant="error"
        role="alert"
        textId={props.errorTextId}
        data-testid="file-details-panel-error"
      />
      <Button
        type="button"
        variant="secondary"
        onClick={() => void props.onRetry()}
        data-testid="file-details-panel-retry"
      >
        <Text variant="action" textId="files.folder.retry" />
      </Button>
    </div>
  );
};
