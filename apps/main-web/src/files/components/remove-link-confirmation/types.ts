// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive, RemoveLinkTarget } from "../../types.js";

export type RemoveLinkConfirmationProps = {
  readonly target: RemoveLinkTarget;
  readonly familyId: Drive["familyId"];
  readonly onCancel: () => void;
  readonly onRemoved: () => void;
};
