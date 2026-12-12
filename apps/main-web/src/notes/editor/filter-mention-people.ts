// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPerson } from "../types.js";
import { normalizeMentionName } from "./normalize-mention-name.js";

export const filterMentionPeople = (
  people: readonly MentionPerson[],
  query: string,
): MentionPerson[] => {
  const needle = normalizeMentionName(query);
  return people
    .filter((person) => normalizeMentionName(person.displayName).includes(needle))
    .sort(
      (left, right) =>
        Number(!normalizeMentionName(left.displayName).startsWith(needle)) -
        Number(!normalizeMentionName(right.displayName).startsWith(needle)),
    );
};
