// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const parsePlanDate = (value: string): Date => new Date(`${value}T00:00:00.000Z`);
