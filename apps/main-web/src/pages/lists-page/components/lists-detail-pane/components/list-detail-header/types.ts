// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { ReactNode } from "react";

export type ListDetailHeaderProps = {
  readonly title: string;
  readonly listType: ListType;
  readonly spaceName: string | null;
  readonly doneCount: number;
  readonly totalCount: number;
  readonly viewOnly?: boolean;
  readonly actions?: ReactNode;
};
