// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const toTrashOrderBy = () => [{ deletedAt: "desc" as const }, { noteId: "asc" as const }];
