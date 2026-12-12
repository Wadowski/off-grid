// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkPickerTargetType } from "../../../../../../../../../../link-picker/types.js";

export type NoteLinkChooserProps = {
  readonly onChoose: (targetType: Extract<LinkPickerTargetType, "file" | "calendar-event">) => void;
  readonly onCancel: () => void;
};
