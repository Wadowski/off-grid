// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "../../../files/types.js";
import type { LinkSubject } from "../../../relations/types.js";
import type { LinkPickerTargetType } from "../../types.js";

export type LinkActionProps = {
  readonly testId: string;
  readonly subject: LinkSubject;
  readonly targetType: LinkPickerTargetType;
  readonly familyId: Drive["familyId"];
  readonly linkedIds: ReadonlySet<string>;
  readonly onLinked: () => void;
};
