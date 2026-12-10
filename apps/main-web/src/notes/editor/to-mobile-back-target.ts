// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toNotesPath } from "../to-notes-path.js";
import type { MobileBackTarget, NoteFolder } from "../types.js";
import { toBreadcrumb } from "./to-breadcrumb.js";

export const toMobileBackTarget = (
  owner: string,
  folder: string,
  folders: readonly NoteFolder[],
): MobileBackTarget => ({
  to: toNotesPath({ owner, folder }),
  label: toBreadcrumb(folder, folders),
});
