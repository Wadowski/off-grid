// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import { mobileListExcerptStyle } from "./styles.js";
import type { MobileListExcerptProps } from "./types.js";

export const MobileListExcerpt = ({ excerpt }: MobileListExcerptProps) => (
  <Text variant="body" value={excerpt} style={mobileListExcerptStyle} />
);
