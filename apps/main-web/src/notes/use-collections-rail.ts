// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EMPTY_OWNER_COLLECTIONS, EMPTY_OWNER_TAGS, PERSONAL_OWNER } from "./constants.js";
import { loadOwnerCollections } from "./load-owner-collections.js";
import { loadOwnerTags } from "./load-owner-tags.js";
import { toOwnerScope } from "./to-owner-scope.js";
import { useNotesChanged } from "./use-notes-changed.js";
import type { CollectionsRail, NoteOwner, OwnerCollections, OwnerTags } from "./types.js";

export const useCollectionsRail = (
  familyIds: readonly string[],
  selectedOwner: NoteOwner,
): CollectionsRail => {
  const [owners, setOwners] = useState<Readonly<Record<string, OwnerCollections>>>({});
  const [tags, setTags] = useState<OwnerTags>(EMPTY_OWNER_TAGS);
  const latestOwnerRequest = useRef(new Map<string, number>());
  const requestedOwners = useRef(new Set<string>());
  const latestTagsRequest = useRef(0);
  const ownerIdsKey = [PERSONAL_OWNER, ...familyIds].join(",");

  const refreshOwner = useCallback(async (owner: NoteOwner) => {
    const request = (latestOwnerRequest.current.get(owner) ?? 0) + 1;
    latestOwnerRequest.current.set(owner, request);
    const isLatest = () => latestOwnerRequest.current.get(owner) === request;
    setOwners((current) => ({
      ...current,
      [owner]: { ...(current[owner] ?? EMPTY_OWNER_COLLECTIONS), status: "loading" },
    }));
    try {
      const collections = await loadOwnerCollections(toOwnerScope(owner), owner === PERSONAL_OWNER);
      if (isLatest()) {
        setOwners((current) => ({ ...current, [owner]: { ...collections, status: "ready" } }));
      }
    } catch {
      if (isLatest()) {
        setOwners((current) => ({
          ...current,
          [owner]: { ...EMPTY_OWNER_COLLECTIONS, status: "failed" },
        }));
      }
    }
  }, []);

  const refreshTags = useCallback(async (owner: NoteOwner) => {
    const request = ++latestTagsRequest.current;
    const isLatest = () => request === latestTagsRequest.current;
    setTags({ status: "loading", tags: [] });
    try {
      const loaded = await loadOwnerTags(toOwnerScope(owner));
      if (isLatest()) {
        setTags({ status: "ready", tags: loaded });
      }
    } catch {
      if (isLatest()) {
        setTags({ status: "failed", tags: [] });
      }
    }
  }, []);

  useEffect(() => {
    for (const owner of ownerIdsKey.split(",")) {
      if (requestedOwners.current.has(owner)) {
        continue;
      }
      requestedOwners.current.add(owner);
      void refreshOwner(owner);
    }
  }, [ownerIdsKey, refreshOwner]);

  useEffect(() => {
    void refreshTags(selectedOwner);
  }, [selectedOwner, refreshTags]);

  useNotesChanged(() => {
    for (const owner of ownerIdsKey.split(",")) {
      void refreshOwner(owner);
    }
  });

  return useMemo(
    () => ({ owners, tags, refreshOwner, refreshTags }),
    [owners, tags, refreshOwner, refreshTags],
  );
};
