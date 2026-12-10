// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { SearchCountLabel } from "./types.js";

export const SearchCountLabelText = ({ count }: { readonly count: SearchCountLabel }) => (
  <Text
    variant="caption"
    element="span"
    textId={count.atLeast ? "shell.search.countAtLeast" : "shell.search.countExact"}
    values={{ count: count.count }}
  />
);
