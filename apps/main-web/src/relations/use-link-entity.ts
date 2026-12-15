// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRef, useState } from "react";
import { webRelationsClient } from "../api/web-api-client.js";
import type { Drive } from "../files/types.js";
import { useToast } from "../toasts/use-toast.js";
import { LINKED_TEXT_IDS } from "./constants.js";
import { toLinkErrorTextId } from "./to-link-error-text-id.js";
import type {
  LinkEntityErrorTextId,
  LinkEntityState,
  LinkEntityStatus,
  LinkSubject,
} from "./types.js";

export const useLinkEntity = (
  subject: LinkSubject | null,
  onLinked: () => void,
): LinkEntityState => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<LinkEntityStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<LinkEntityErrorTextId | null>(null);
  const linkInFlight = useRef(false);

  const link = async (
    targetType: LinkSubject["type"],
    targetId: string,
    familyId: Drive["familyId"],
  ): Promise<boolean> => {
    if (subject === null || linkInFlight.current) {
      return false;
    }
    linkInFlight.current = true;
    setStatus("linking");
    setErrorTextId(null);
    try {
      await webRelationsClient.createCrossEntityLink(
        { sourceType: subject.type, sourceId: subject.id, targetType, targetId },
        familyId ?? undefined,
      );
      showToast({ tone: "success", textId: LINKED_TEXT_IDS[targetType] });
      setStatus("idle");
      onLinked();
      return true;
    } catch (error) {
      setErrorTextId(toLinkErrorTextId(error));
      setStatus("failed");
      return false;
    } finally {
      linkInFlight.current = false;
    }
  };

  const clearError = () => setErrorTextId(null);

  return { status, errorTextId, clearError, link };
};
