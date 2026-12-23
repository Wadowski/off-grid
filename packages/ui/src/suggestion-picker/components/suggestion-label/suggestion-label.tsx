// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import { suggestionLabelStyle, suggestionMarkStyle, suggestionMarkTextStyle } from "./styles.js";
import type { SuggestionLabelProps } from "./types.js";

export const SuggestionLabel = ({ label, match }: SuggestionLabelProps) =>
  match === null ? (
    <Text variant="body" element="span" style={suggestionLabelStyle} value={label} />
  ) : (
    <span style={suggestionLabelStyle}>
      <Text variant="body" element="span" value={label.slice(0, match.start)} />
      <mark style={suggestionMarkStyle}>
        <Text
          variant="body"
          element="span"
          style={suggestionMarkTextStyle}
          value={label.slice(match.start, match.end)}
        />
      </mark>
      <Text variant="body" element="span" value={label.slice(match.end)} />
    </span>
  );
