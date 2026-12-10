// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPerson } from "../types.js";
import { normalizeMentionName } from "./normalize-mention-name.js";

export const isSharedDisplayName = (
  people: readonly MentionPerson[],
  displayName: string,
): boolean =>
  people.filter(
    (person) => normalizeMentionName(person.displayName) === normalizeMentionName(displayName),
  ).length > 1;
