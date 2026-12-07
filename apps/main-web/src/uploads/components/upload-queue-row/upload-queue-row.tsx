// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileTypeIcon, ProgressBar, Text, fileKindFromMimeType } from "@offgrid/ui";
import { useRef } from "react";
import { useRowExit } from "../../use-row-exit.js";
import { UploadQueueRowActions } from "./components/upload-queue-row-actions/upload-queue-row-actions.js";
import { UploadQueueRowStatus } from "./components/upload-queue-row-status/upload-queue-row-status.js";
import { uploadQueueRowNameStyle, uploadQueueRowStyle, uploadQueueRowTopStyle } from "./styles.js";
import type { UploadQueueRowProps } from "./types.js";

export const UploadQueueRow = ({
  item,
  testIdPrefix,
  canRetry,
  onRetry,
  onDismiss,
  onExited,
}: UploadQueueRowProps) => {
  const rowRef = useRef<HTMLLIElement>(null);
  useRowExit(rowRef, item.exiting, item.id, onExited);
  return (
    <li
      ref={rowRef}
      className="og-upload-row"
      style={uploadQueueRowStyle}
      data-testid={`${testIdPrefix}-row`}
      data-status={item.status}
      data-state={item.exiting ? "closed" : "open"}
    >
      <div style={uploadQueueRowTopStyle}>
        <FileTypeIcon kind={fileKindFromMimeType(item.mimeType, false)} size="sm" />
        <Text
          variant="body"
          value={item.name}
          element="span"
          title={item.name}
          style={uploadQueueRowNameStyle}
        />
        <UploadQueueRowStatus item={item} />
        {item.status === "failed" ? (
          <UploadQueueRowActions
            name={item.name}
            testIdPrefix={testIdPrefix}
            canRetry={canRetry}
            onRetry={() => onRetry(item.id)}
            onDismiss={() => onDismiss(item.id)}
          />
        ) : null}
      </div>
      <ProgressBar
        label={item.name}
        percent={item.status === "failed" ? 0 : item.percent}
        tone={item.status === "done" ? "good" : "accent"}
        testId={`${testIdPrefix}-progress`}
      />
    </li>
  );
};
