// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { registerFamilyMembershipSubscribers } from "./events/family-membership/register-family-membership-subscribers.js";
import { registerUserDirectorySubscribers } from "./events/user-directory/register-user-directory-subscribers.js";
import type { NotesSubscriberContext } from "./types.js";

export const createNotesModule = () => ({
  name: "notes",
  registerSubscribers: (context: NotesSubscriberContext) => {
    registerFamilyMembershipSubscribers(context);
    registerUserDirectorySubscribers(context);
  },
});
