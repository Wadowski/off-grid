// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { SegmentedControl } from "../../../segmented-control/segmented-control.js";
import type { SegmentedControlOption } from "../../../segmented-control/types.js";
import type { MobileListViewOption, MobileListViewToggleProps } from "./types.js";

const toOption = <Value extends string>(
  option: MobileListViewOption<Value>,
): SegmentedControlOption<Value> => ({
  value: option.value,
  ariaLabelTextId: option.ariaLabelTextId,
  label: <MaterialIcon name={option.icon} size="18px" color="currentColor" />,
});

export const MobileListViewToggle = <Value extends string>({
  labelTextId,
  options,
  value,
  onChange,
}: MobileListViewToggleProps<Value>) => (
  <SegmentedControl
    labelTextId={labelTextId}
    options={options.map(toOption)}
    value={value}
    onChange={onChange}
  />
);
