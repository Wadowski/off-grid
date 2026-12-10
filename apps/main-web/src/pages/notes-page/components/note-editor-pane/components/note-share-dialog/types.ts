// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSharesState } from "../../../../../../notes/shares/types.js";

export type NoteShareDialogProps = {
  readonly isFamily: boolean;
  readonly ownerLabel: string | null;
  readonly familyId: string | undefined;
  readonly sharing: NoteSharesState;
  readonly onClose: () => void;
};
