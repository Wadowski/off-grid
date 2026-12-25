// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilySummary } from "../../../../types.js";

export type ListCreateControlProps = {
  readonly view: string;
  readonly phone: boolean;
  readonly count: number;
  readonly families: readonly FamilySummary[];
};
