// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerTargetType } from "../../types.js";

export type LinkPickerTypeSwitcherProps = {
  readonly targetTypes: readonly LinkPickerTargetType[];
  readonly activeType: LinkPickerTargetType;
  readonly onChange: (targetType: LinkPickerTargetType) => void;
};
