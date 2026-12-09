// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE relations.cross_entity_link, relations.linkable_entity_guest, relations.linkable_entity, relations.linkable_file, relations.linkable_note, relations.linkable_note_share, relations.linkable_note_folder, relations.linkable_entity_grant, relations.linkable_container, relations.family_member RESTART IDENTITY CASCADE`;
