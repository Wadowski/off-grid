// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPerson } from "../types.js";

const normalize = (text: string): string => text.toLowerCase();

export const filterMentionPeople = (
  people: readonly MentionPerson[],
  query: string,
): MentionPerson[] => {
  const needle = normalize(query);
  return people
    .filter((person) => normalize(person.displayName).includes(needle))
    .sort(
      (left, right) =>
        Number(!normalize(left.displayName).startsWith(needle)) -
        Number(!normalize(right.displayName).startsWith(needle)),
    );
};
