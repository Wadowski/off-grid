// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";

export type ListDetailProgressProps = {
  readonly listType: ListType;
  readonly doneCount: number;
  readonly totalCount: number;
};
