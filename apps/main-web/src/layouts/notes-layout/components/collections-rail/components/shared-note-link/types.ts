// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedWithMeItem } from "@offgrid/ui";

export type SharedNoteLinkProps = {
  readonly sharerId: string;
  readonly note: SharedWithMeItem;
  readonly selected: boolean;
};
