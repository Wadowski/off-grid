// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl } from "@offgrid/ui";
import { LINK_PICKER_TYPE_TEXT_IDS } from "../../constants.js";
import type { LinkPickerTypeSwitcherProps } from "./types.js";

export const LinkPickerTypeSwitcher = ({
  targetTypes,
  activeType,
  onChange,
}: LinkPickerTypeSwitcherProps) => {
  if (targetTypes.length < 2) {
    return null;
  }
  return (
    <SegmentedControl
      labelTextId="linkPicker.typeSwitcherLabel"
      options={targetTypes.map((targetType) => ({
        value: targetType,
        labelTextId: LINK_PICKER_TYPE_TEXT_IDS[targetType],
      }))}
      value={activeType}
      onChange={onChange}
    />
  );
};
