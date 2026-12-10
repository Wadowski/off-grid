// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toDueOnDate = (dueOn: string): Date => new Date(`${dueOn}T00:00:00.000Z`);
