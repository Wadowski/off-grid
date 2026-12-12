// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerView, MentionQuery, NoteMentionables } from "../types.js";
import { filterMentionPeople } from "./filter-mention-people.js";
import { isSharedDisplayName } from "./is-shared-display-name.js";

const CLOSED: MentionPickerView = { kind: "closed" };

export const toMentionPickerView = (
  query: MentionQuery | null,
  mentionables: NoteMentionables,
  enabled: boolean,
): MentionPickerView => {
  if (!enabled || query === null || mentionables.status === "failed") {
    return CLOSED;
  }
  if (mentionables.status === "loading") {
    return { kind: "loading" };
  }
  if (mentionables.people.length === 0) {
    return { kind: "noOne" };
  }
  const matches = filterMentionPeople(mentionables.people, query.query);
  if (matches.length === 0) {
    return CLOSED;
  }
  return {
    kind: "list",
    items: matches.map((person) => ({
      person,
      sharesName: isSharedDisplayName(mentionables.people, person.displayName),
    })),
  };
};
