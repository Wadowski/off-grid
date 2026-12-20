// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const listItemStatusOptionsByType = {
  general: [
    { status: "open", isDone: false },
    { status: "done", isDone: true },
  ],
  shopping: [
    { status: "to_buy", isDone: false },
    { status: "bought", isDone: true },
  ],
} as const;
