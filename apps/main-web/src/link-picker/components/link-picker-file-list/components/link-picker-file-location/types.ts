// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerLocation } from "../../../../../files/types.js";

export type LinkPickerFileLocationProps = {
  readonly location: LinkFilePickerLocation;
  readonly onBack: () => void;
};
