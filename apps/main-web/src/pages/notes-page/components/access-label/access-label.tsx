// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AccessLabel as SharedAccessLabel } from "@offgrid/ui";
import type { AccessLabelProps } from "./types.js";

export const AccessLabel = ({ canEdit }: AccessLabelProps) => (
  <SharedAccessLabel
    canEdit={canEdit}
    canEditTextId="notes.shared.canEdit"
    viewOnlyTextId="notes.shared.viewOnly"
  />
);
