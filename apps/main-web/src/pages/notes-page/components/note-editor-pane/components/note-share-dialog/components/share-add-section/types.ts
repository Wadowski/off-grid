// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  NoteSharesState,
  ShareTargetsState,
} from "../../../../../../../../notes/shares/types.js";

export type ShareAddSectionProps = {
  readonly search: ShareTargetsState;
  readonly sharing: NoteSharesState;
};
