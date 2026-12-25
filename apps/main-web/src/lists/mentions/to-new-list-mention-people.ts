// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilyMemberEntry } from "../../files/types.js";
import type { MentionPerson } from "../../mentions/types.js";

export const toNewListMentionPeople = (
  members: readonly FamilyMemberEntry[],
  authorUserId: string | null,
): MentionPerson[] =>
  members.flatMap((member) =>
    member.userId === authorUserId || member.displayName === null
      ? []
      : [{ userId: member.userId, displayName: member.displayName }],
  );
