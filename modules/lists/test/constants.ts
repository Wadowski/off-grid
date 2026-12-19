// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const RESET_SQL = `TRUNCATE lists.list, lists.family_membership, lists.family_member_role, lists.user_directory RESTART IDENTITY CASCADE`;
