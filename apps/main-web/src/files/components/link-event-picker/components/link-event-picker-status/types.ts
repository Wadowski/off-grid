// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkEventPickerStatusKind } from "../../types.js";

export type LinkEventPickerStatusProps = {
  readonly kind: LinkEventPickerStatusKind;
  readonly onRetry: () => Promise<void>;
};
