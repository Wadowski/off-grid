// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SegmentedControlOption } from "@offgrid/ui";
import type { NoteShareLevel } from "../../../../../../notes/shares/types.js";

export const SHARE_LEVEL_OPTIONS: readonly SegmentedControlOption<NoteShareLevel>[] = [
  { value: "view", labelTextId: "notes.share.levelView" },
  { value: "edit", labelTextId: "notes.share.levelEdit" },
];

export const SHARE_LEVEL_SELECT_OPTIONS = [
  { value: "view", labelTextId: "notes.share.levelView" },
  { value: "edit", labelTextId: "notes.share.levelEdit" },
] as const;
