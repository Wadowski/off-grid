// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerSourceProps, LinkPickerTargetType } from "../../types.js";

export type LinkPickerSourceSwitchProps = LinkPickerSourceProps & {
  readonly targetType: LinkPickerTargetType;
};
