// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ModuleDatabase } from "@offgrid/db";
import { deleteCrossEntityLink } from "../../infrastructure/cross-entity-links/delete-cross-entity-link.js";
import { findCrossEntityLinkById } from "../../infrastructure/cross-entity-links/find-cross-entity-link-by-id.js";
import { setLinkContext } from "../../infrastructure/cross-entity-links/set-link-context.js";
import { linkKindAdapters } from "../../infrastructure/link-kinds/link-kind-adapters.js";
import { resolveLinkEnds } from "../../infrastructure/link-kinds/resolve-link-ends.js";
import type { ActingContext, LinkEndpoint, RemoveCrossEntityLinkOutcome } from "../../types.js";

export const removeCrossEntityLink = (
  db: ModuleDatabase,
  acting: ActingContext,
  linkId: string,
): Promise<RemoveCrossEntityLinkOutcome> =>
  db.$transaction(async (tx) => {
    await setLinkContext(tx, acting);
    const link = await findCrossEntityLinkById(tx, linkId);
    if (link === null) {
      return { outcome: "not-found" };
    }
    const governing = [link.source, link.target].filter(
      (endpoint) => linkKindAdapters[endpoint.entityType].endGovernsLinks,
    );
    if (governing.length === 0) {
      const deleted = await deleteCrossEntityLink(tx, linkId);
      return deleted ? { outcome: "found", value: null } : { outcome: "not-found" };
    }
    const ends = await resolveLinkEnds(linkKindAdapters, tx, acting, governing);
    if (ends.length !== distinctCount(governing)) {
      return { outcome: "not-found" };
    }
    if (ends.some((end) => end.access === "read")) {
      return { outcome: "forbidden" };
    }
    const deleted = await deleteCrossEntityLink(tx, linkId);
    return deleted ? { outcome: "found", value: null } : { outcome: "not-found" };
  });

const distinctCount = (endpoints: readonly LinkEndpoint[]): number =>
  new Set(endpoints.map((endpoint) => `${endpoint.entityType}:${endpoint.entityId}`)).size;
