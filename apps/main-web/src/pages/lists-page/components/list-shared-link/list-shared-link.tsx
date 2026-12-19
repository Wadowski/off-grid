// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AccessLabel, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { listSharedLinkStyle } from "./styles.js";
import type { ListSharedLinkProps } from "./types.js";

export const ListSharedLink = ({ listId, title, canEdit }: ListSharedLinkProps) => (
  <Link to={`/lists/${listId}`} style={listSharedLinkStyle} data-testid="lists-shared-link">
    <Text variant="caption" element="span" value={title} />
    <AccessLabel
      canEdit={canEdit}
      canEditTextId="lists.shared.canEdit"
      viewOnlyTextId="lists.shared.viewOnly"
    />
  </Link>
);
