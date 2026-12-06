// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkFilePickerProps } from "../../../../files/components/link-file-picker/types.js";

export type LinkFileActionProps = Omit<LinkFilePickerProps, "onClose">;
