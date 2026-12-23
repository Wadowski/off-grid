// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import {
  optionListRowStyle,
  optionListRowTextStyle,
  optionListRowTrailingStyle,
} from "./styles.js";
import type { OptionListRowProps } from "../../types.js";

export const OptionListRow = ({
  optionId,
  item,
  selected,
  density,
  onSelect,
}: OptionListRowProps) => (
  <div
    id={optionId}
    role="option"
    aria-selected={selected}
    aria-describedby={item.description === undefined ? undefined : `${optionId}-description`}
    style={optionListRowStyle(selected, density)}
    onPointerDown={(event) => event.preventDefault()}
    onClick={onSelect}
  >
    {item.leading}
    <span style={optionListRowTextStyle}>
      {item.labelContent ?? <Text variant="body" value={item.label} />}
      {item.description === undefined ? null : (
        <span id={`${optionId}-description`}>{item.description}</span>
      )}
    </span>
    {item.trailing === undefined ? null : (
      <span style={optionListRowTrailingStyle}>{item.trailing}</span>
    )}
  </div>
);
