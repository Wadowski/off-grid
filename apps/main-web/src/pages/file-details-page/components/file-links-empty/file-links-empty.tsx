// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { fileLinksEmptyStyle } from "./styles.js";

export const FileLinksEmpty = () => (
  <div style={fileLinksEmptyStyle} data-testid="file-links-empty">
    <Text variant="body" textId="files.details.links.empty" />
  </div>
);
