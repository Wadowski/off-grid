// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Mentionables } from "./types.js";

export const MENTION_QUERY_MAX_LENGTH = 50;

export const MENTIONABLES_STALE_MS = 60_000;

export const MENTIONABLES_LOADING: Mentionables = { status: "loading", people: [] };
