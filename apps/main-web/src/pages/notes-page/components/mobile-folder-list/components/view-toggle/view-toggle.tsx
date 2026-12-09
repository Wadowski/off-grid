// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, SegmentedControl } from "@offgrid/ui";
import { NOTE_VIEW_OPTIONS } from "../../../../../../notes/constants.js";
import type { NoteViewOption } from "../../../../../../notes/types.js";
import type { ViewToggleProps } from "./types.js";

const toOption = (option: NoteViewOption) => ({
  value: option.value,
  ariaLabelTextId: option.ariaLabelTextId,
  label: <MaterialIcon name={option.icon} size="18px" color="currentColor" />,
});

export const ViewToggle = ({ value, onChange }: ViewToggleProps) => (
  <SegmentedControl
    labelTextId="notes.mobile.viewLabel"
    options={NOTE_VIEW_OPTIONS.map(toOption)}
    value={value}
    onChange={onChange}
  />
);
