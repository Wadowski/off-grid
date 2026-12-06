// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isLinkRemovable } from "../../domain/is-link-removable.js";
import type { ActingContext, CrossEntityLinkWithTitle } from "../../types.js";
import { toCrossEntityLink } from "./to-cross-entity-link.js";
import { toCrossEntityLinkEnd } from "./to-cross-entity-link-end.js";

export const toCrossEntityLinkWithTitle = (
  item: CrossEntityLinkWithTitle,
  acting: ActingContext,
) => ({
  ...toCrossEntityLink(item.link),
  title: item.end.title,
  end: toCrossEntityLinkEnd(item.end),
  canRemove: isLinkRemovable(item.link.owner, acting),
});
