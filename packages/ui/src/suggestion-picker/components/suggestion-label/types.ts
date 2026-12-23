// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SuggestionMatch } from "../../types.js";

export type SuggestionLabelProps = {
  readonly label: string;
  readonly match: SuggestionMatch | null;
};
