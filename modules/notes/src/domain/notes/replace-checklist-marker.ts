// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CHECKLIST_MARKER_PATTERN } from "../../constants.js";

export const replaceChecklistMarker = (line: string, checked: boolean): string =>
  line.replace(CHECKLIST_MARKER_PATTERN, `$1${checked ? "x" : " "}`);
