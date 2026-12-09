// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { isSameEndpoint } from "../../domain/is-same-endpoint.js";
import { otherEndOf } from "../../domain/other-end-of.js";
import { findCrossEntityLinksOf } from "../../infrastructure/cross-entity-links/find-cross-entity-links-of.js";
import { setLinkContext } from "../../infrastructure/cross-entity-links/set-link-context.js";
import { linkKindAdapters } from "../../infrastructure/link-kinds/link-kind-adapters.js";
import { resolveLinkEnds } from "../../infrastructure/link-kinds/resolve-link-ends.js";
import type {
  ActingContext,
  CrossEntityLinkOutcome,
  CrossEntityLinkWithTitle,
  LinkEndpoint,
} from "../../types.js";

export const listCrossEntityLinks = (
  db: ModuleDatabase,
  acting: ActingContext,
  endpoint: LinkEndpoint,
): Promise<CrossEntityLinkOutcome<CrossEntityLinkWithTitle[]>> =>
  db.$transaction(async (tx) => {
    await setLinkContext(tx, acting);
    const [self] = await resolveLinkEnds(linkKindAdapters, tx, acting, [endpoint]);
    if (self === undefined) {
      return { outcome: "not-found" };
    }
    const links = await findCrossEntityLinksOf(tx, endpoint);
    const ends = await resolveLinkEnds(
      linkKindAdapters,
      tx,
      acting,
      links.map((link) => otherEndOf(link, endpoint)),
    );
    const value = links.flatMap((link): CrossEntityLinkWithTitle[] => {
      const other = otherEndOf(link, endpoint);
      const match = ends.find((end) => end.listable && isSameEndpoint(end, other));
      return match === undefined ? [] : [{ link, end: match }];
    });
    return { outcome: "found", value };
  });
