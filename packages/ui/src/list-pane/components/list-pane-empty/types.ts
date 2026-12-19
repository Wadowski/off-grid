// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EmptyStateProps } from "../../../empty-state/types.js";

export type ListPaneEmptyProps = Pick<
  EmptyStateProps,
  "testId" | "titleTextId" | "hintTextId" | "action"
>;
