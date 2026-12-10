// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CollectionsRail, NoteSelection, SharedWithMeState } from "../../../../notes/types.js";

export type RailFamily = {
  readonly id: string;
  readonly name: string;
};

export type CollectionsRailProps = {
  readonly families: readonly RailFamily[];
  readonly rail: CollectionsRail;
  readonly shared: SharedWithMeState;
  readonly selection: NoteSelection;
  readonly onNewFolder: () => void;
};
