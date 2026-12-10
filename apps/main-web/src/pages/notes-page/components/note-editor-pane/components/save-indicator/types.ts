// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NoteSaveStatus } from "../../../../../../notes/types.js";

export type SaveIndicatorProps = {
  readonly status: NoteSaveStatus;
  readonly onRetry: () => void;
};
