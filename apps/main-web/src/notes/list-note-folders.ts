// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import type { NoteOwnerScope } from "./types.js";

export const listNoteFolders = ({ scope, familyId }: NoteOwnerScope) =>
  webNotesClient.listNoteFolders({ scope }, familyId);
