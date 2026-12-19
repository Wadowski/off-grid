// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchSourceStates } from "./types.js";

export const idleSourceStates = (): SearchSourceStates => ({
  events: { status: "idle", items: [], hasMore: false },
  files: { status: "idle", items: [], hasMore: false },
  notes: { status: "idle", items: [], hasMore: false },
  lists: { status: "idle", items: [], hasMore: false },
});
