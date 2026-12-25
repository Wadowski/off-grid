// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LoadMentionPeople, Mentionables } from "./types.js";

export const fetchMentionables = async (loadPeople: LoadMentionPeople): Promise<Mentionables> => {
  try {
    return { status: "ready", people: await loadPeople() };
  } catch {
    return { status: "failed", people: [] };
  }
};
