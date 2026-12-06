// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerLocation } from "../../../../types.js";

export type LinkFilePickerLocationProps = {
  readonly location: LinkFilePickerLocation;
  readonly onBack: () => void;
};
