// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DayEnergy } from "../../../../food/types.js";

export type WeekDayHeaderProps = {
  readonly date: string;
  readonly isToday: boolean;
  readonly energy: DayEnergy | undefined;
};
