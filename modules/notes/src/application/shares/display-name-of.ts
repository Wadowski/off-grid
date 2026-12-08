// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { UNKNOWN_PERSON_NAME } from "../../constants.js";
import type { DirectoryEntry } from "../../types.js";

export const displayNameOf = (entries: readonly DirectoryEntry[], userId: string): string =>
  entries.find((entry) => entry.userId === userId)?.displayName ?? UNKNOWN_PERSON_NAME;
