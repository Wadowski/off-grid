// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkSubject } from "../relations/types.js";
import type { LinkPickerTargetType } from "./types.js";

export const toExcludedLinkId = (
  subject: LinkSubject | null,
  targetType: LinkPickerTargetType,
): string | null => (subject !== null && subject.type === targetType ? subject.id : null);
