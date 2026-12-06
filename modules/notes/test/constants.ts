// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE notes.note_mention, notes.note_tag, notes.note, notes.folder, notes.family_membership RESTART IDENTITY CASCADE`;
