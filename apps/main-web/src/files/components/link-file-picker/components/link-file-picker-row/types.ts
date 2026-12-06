// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerRow } from "../../../../types.js";

export type LinkFilePickerRowItemProps = {
  readonly row: LinkFilePickerRow;
  readonly linked: boolean;
  readonly disabled: boolean;
  readonly onChoose: () => void;
};
