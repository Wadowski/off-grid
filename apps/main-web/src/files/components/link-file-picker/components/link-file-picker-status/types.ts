// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerStatusKind } from "../../../../types.js";

export type LinkFilePickerStatusProps = {
  readonly kind: LinkFilePickerStatusKind;
  readonly onRetry: () => Promise<void>;
};
