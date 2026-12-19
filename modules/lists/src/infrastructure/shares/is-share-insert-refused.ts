// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isShareInsertRefused = (error: unknown): boolean =>
  error instanceof Error && error.message.includes("row-level security");
