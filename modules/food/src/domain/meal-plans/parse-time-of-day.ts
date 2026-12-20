// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const parseTimeOfDay = (value: string): Date => new Date(`1970-01-01T${value}:00.000Z`);
