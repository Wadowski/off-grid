// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RemoveLinkErrorTextId } from "../../types.js";

export type RemoveLinkDialogProps = {
  readonly title: string;
  readonly narrow: boolean;
  readonly pending: boolean;
  readonly errorTextId: RemoveLinkErrorTextId | null;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
};
