// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

// The end date of a to-do is a calendar day. It is stored as a UTC midnight, so the
// day reads back the same in every time zone (see to-due-on-day.ts).
export const toDueOnDate = (dueOn: string): Date => new Date(`${dueOn}T00:00:00.000Z`);
