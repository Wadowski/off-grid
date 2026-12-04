// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { fileLinksFailedStyle } from "./styles.js";
import type { FileLinksFailedProps } from "../../types.js";

export const FileLinksFailed = ({ onRetry }: FileLinksFailedProps) => (
  <div role="alert" style={fileLinksFailedStyle} data-testid="file-links-failed">
    <Text variant="error" textId="files.details.links.failed" />
    <Button type="button" variant="secondary" onClick={() => void onRetry()}>
      <Text variant="action" textId="files.folder.retry" />
    </Button>
  </div>
);
