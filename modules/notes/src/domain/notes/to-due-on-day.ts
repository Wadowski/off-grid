// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toDueOnDay = (dueOn: Date): string => dueOn.toISOString().slice(0, 10);
