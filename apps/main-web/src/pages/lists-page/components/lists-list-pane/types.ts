// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { ListsSelection } from "../../../../lists/types.js";

export type ListsListPaneProps = {
  readonly selection: ListsSelection;
  readonly title?: ReactNode;
};
