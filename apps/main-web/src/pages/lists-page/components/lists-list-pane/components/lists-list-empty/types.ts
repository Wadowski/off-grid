// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EmptyStateProps } from "@offgrid/ui";

export type ListsListEmptyProps = {
  readonly variant: "collection" | "trash" | "shared" | "noMatch";
  readonly onClearFilter?: () => void;
};

export type ListsListEmptyCopy = Pick<EmptyStateProps, "titleTextId" | "hintTextId">;
