// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, SegmentedControl } from "@offgrid/ui";
import type { NoteViewMode } from "../../../../../../notes/types.js";
import type { ViewToggleProps } from "./types.js";

const VIEW_OPTIONS = [
  { value: "grid", icon: "grid_view", ariaLabelTextId: "notes.mobile.viewGrid" },
  { value: "list", icon: "view_list", ariaLabelTextId: "notes.mobile.viewList" },
] as const satisfies readonly {
  readonly value: NoteViewMode;
  readonly icon: string;
  readonly ariaLabelTextId: "notes.mobile.viewGrid" | "notes.mobile.viewList";
}[];

const toOption = (option: (typeof VIEW_OPTIONS)[number]) => ({
  value: option.value,
  ariaLabelTextId: option.ariaLabelTextId,
  label: <MaterialIcon name={option.icon} size="18px" color="currentColor" />,
});

export const ViewToggle = ({ value, onChange }: ViewToggleProps) => (
  <SegmentedControl
    labelTextId="notes.mobile.viewLabel"
    options={VIEW_OPTIONS.map(toOption)}
    value={value}
    onChange={onChange}
  />
);
