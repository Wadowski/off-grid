// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AccessLabel, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { toListsPath } from "../../../../../../lists/to-lists-path.js";
import { LISTS_SHARED_VIEW_PREFIX } from "../../../../../../lists/constants.js";
import { listsSharedLinkStyle } from "./styles.js";
import type { ListsSharedLinkProps } from "./types.js";

export const ListsSharedLink = ({
  sharerId,
  listId,
  title,
  canEdit,
  selected,
}: ListsSharedLinkProps) => (
  <Link
    to={toListsPath({ view: `${LISTS_SHARED_VIEW_PREFIX}${sharerId}`, listId })}
    style={listsSharedLinkStyle(selected)}
    aria-current={selected ? "page" : undefined}
    data-testid="lists-shared-link"
  >
    <Text variant="caption" element="span" value={title} />
    <AccessLabel
      canEdit={canEdit}
      canEditTextId="lists.shared.canEdit"
      viewOnlyTextId="lists.shared.viewOnly"
    />
  </Link>
);
