// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, SegmentedControl } from "@offgrid/ui";
import type { NoteEditorMode } from "../../../../../../notes/types.js";
import type { ModeToggleProps } from "./types.js";

export const ModeToggle = ({ mode, onChange, size = "compact" }: ModeToggleProps) => (
  <SegmentedControl<NoteEditorMode>
    labelTextId="notes.editor.modeLabel"
    size={size}
    value={mode}
    onChange={onChange}
    options={[
      {
        value: "preview",
        label: <MaterialIcon name="visibility" size="18px" color="currentColor" />,
        ariaLabelTextId: "notes.editor.modePreview",
      },
      {
        value: "raw",
        label: <MaterialIcon name="code" size="18px" color="currentColor" />,
        ariaLabelTextId: "notes.editor.modeRaw",
      },
    ]}
  />
);
