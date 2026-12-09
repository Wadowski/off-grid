// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNotesGroup } from "../../../../notes/types.js";

export type AccessLabelProps = {
  readonly accessType: SharedNotesGroup["notes"][number]["accessType"];
};
