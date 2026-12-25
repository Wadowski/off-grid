// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PlanScope, PlanScopeChoice } from "./types.js";

export const toPlanScopeFilter = (scope: PlanScope): PlanScopeChoice =>
  scope === "personal" ? "mine" : "family";
