// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  NoteShareTarget,
  ShareTargetsState,
} from "../../../../../../../../../../notes/shares/types.js";

export type ShareTargetResultsProps = {
  readonly search: ShareTargetsState;
  readonly chosenUserId: string | null;
  readonly onChoose: (target: NoteShareTarget) => void;
};
