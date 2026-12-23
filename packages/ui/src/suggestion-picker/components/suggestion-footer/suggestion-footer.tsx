// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import {
  suggestionFooterStyle,
  suggestionHintsStyle,
  suggestionKeyStyle,
  suggestionSeparatorStyle,
} from "./styles.js";
import type { SuggestionFooterProps } from "./types.js";

export const SuggestionFooter = ({ hints, noteTextId }: SuggestionFooterProps) => (
  <div style={suggestionFooterStyle}>
    <span style={suggestionHintsStyle}>
      {hints.map((hint, index) => (
        <span key={hint.textId}>
          {index === 0 ? null : (
            <Text
              variant="caption"
              element="span"
              aria-hidden="true"
              style={suggestionSeparatorStyle}
              value="·"
            />
          )}
          {hint.keyTextIds.map((keyTextId) => (
            <kbd key={keyTextId} style={suggestionKeyStyle}>
              <Text variant="caption" element="span" textId={keyTextId} />
            </kbd>
          ))}
          <Text variant="caption" element="span" textId={hint.textId} />
        </span>
      ))}
    </span>
    <Text variant="caption" element="span" textId={noteTextId} />
  </div>
);
