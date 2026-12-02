// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CurrentUser, FamilySummary } from "../../../../types.js";

export type AppSidebarProps = {
  readonly user: CurrentUser | undefined;
  readonly families: readonly FamilySummary[];
};
