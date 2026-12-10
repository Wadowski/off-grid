// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPerson } from "../types.js";

export const isSharedDisplayName = (
  people: readonly MentionPerson[],
  displayName: string,
): boolean =>
  people.filter((person) => person.displayName.toLowerCase() === displayName.toLowerCase()).length >
  1;
