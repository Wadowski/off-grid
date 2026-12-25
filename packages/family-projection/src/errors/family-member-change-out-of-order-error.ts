// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export class FamilyMemberChangeOutOfOrderError extends Error {
  constructor() {
    super("family member change arrived before an earlier change");
  }
}
