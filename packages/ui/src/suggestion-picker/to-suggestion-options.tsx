// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../text/text.js";
import type { OptionListItem } from "../option-list/types.js";
import { SuggestionLabel } from "./components/suggestion-label/suggestion-label.js";
import type { ToSuggestionOptionsInput } from "./types.js";

export const toSuggestionOptions = ({
  items,
  useCountTextId,
}: ToSuggestionOptionsInput): readonly OptionListItem[] =>
  items.map((item) => ({
    key: item.key,
    label: item.label,
    labelContent: <SuggestionLabel label={item.label} match={item.match} />,
    trailing: <Text variant="caption" textId={useCountTextId} values={{ count: item.useCount }} />,
  }));
