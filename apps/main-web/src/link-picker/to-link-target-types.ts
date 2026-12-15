// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { linkableKinds, type LinkableEntityType } from "@offgrid/contracts";
import { LINK_PICKER_TARGET_TYPE_ORDER } from "./constants.js";
import type { LinkPickerTargetType } from "./types.js";

export const toLinkTargetTypes = (
  subjectType: LinkableEntityType,
): readonly LinkPickerTargetType[] => {
  const kind = linkableKinds.find((candidate) => candidate.type === subjectType);
  const linksWith = (kind?.linksWith ?? []) as readonly LinkPickerTargetType[];
  return LINK_PICKER_TARGET_TYPE_ORDER.filter((targetType) => linksWith.includes(targetType));
};
