// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../text/text.js";
import { countPillStyle, selectedCountPillStyle } from "./styles.js";
import type { CountPillProps } from "./types.js";

export const CountPill = ({ count, testId = "count-pill", selected = false }: CountPillProps) => (
  <Text
    variant="caption"
    value={String(count)}
    style={selected ? selectedCountPillStyle : countPillStyle}
    data-testid={testId}
  />
);
