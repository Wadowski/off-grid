// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type DialogActionsProps = {
  readonly narrow: boolean;
  readonly textId: ParseKeys;
  readonly disabled: boolean;
  readonly saving: boolean;
  readonly testIdPrefix: string;
  readonly onCancel: () => void;
  readonly onSubmit: () => void;
};
