// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "../../../files/types.js";
import type { LinkSubject } from "../../../relations/types.js";
import type { LinkedIdsByType, LinkPickerPick, LinkPickerTargetType } from "../../types.js";

export type LinkActionProps = {
  readonly testId: string;
  readonly subject: LinkSubject | null;
  readonly targetTypes: readonly LinkPickerTargetType[];
  readonly familyId: Drive["familyId"];
  readonly linkedIdsByType: LinkedIdsByType;
  readonly onLinked: () => void;
  readonly onPick?: (pick: LinkPickerPick) => void;
};
