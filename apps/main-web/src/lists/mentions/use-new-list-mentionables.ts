// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listFamilyMembers } from "../../families/list-family-members.js";
import { useMentionables } from "../../mentions/use-mentionables.js";
import { useSession } from "../../session/use-session.js";
import { toNewListMentionPeople } from "./to-new-list-mention-people.js";

export const useNewListMentionables = (familyId: string | null) => {
  const session = useSession();
  const userId = session.status === "signedIn" ? session.user.id : null;
  return useMentionables(
    async () =>
      familyId === null ? [] : toNewListMentionPeople(await listFamilyMembers(familyId), userId),
    `${familyId ?? ""}:${userId ?? ""}`,
  );
};
