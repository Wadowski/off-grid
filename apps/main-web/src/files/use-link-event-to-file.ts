// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRef, useState } from "react";
import { useToast } from "../toasts/use-toast.js";
import { createEventFileLink } from "./files-api.js";
import { toLinkFileErrorTextId } from "./to-link-file-error-text-id.js";
import type {
  Drive,
  FileEntry,
  LinkableEvent,
  LinkEventToFileState,
  LinkFileErrorTextId,
  LinkFileToEventStatus,
} from "./types.js";

export const useLinkEventToFile = (
  eventId: LinkableEvent["id"],
  onLinked: () => void,
): LinkEventToFileState => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<LinkFileToEventStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<LinkFileErrorTextId | null>(null);
  const linkInFlight = useRef(false);

  const link = async (fileId: FileEntry["id"], familyId: Drive["familyId"]): Promise<boolean> => {
    if (linkInFlight.current) {
      return false;
    }
    linkInFlight.current = true;
    setStatus("linking");
    setErrorTextId(null);
    try {
      await createEventFileLink(eventId, fileId, familyId);
      showToast({ tone: "success", textId: "calendar.eventDetails.links.filePicker.linked" });
      setStatus("idle");
      onLinked();
      return true;
    } catch (error) {
      setErrorTextId(toLinkFileErrorTextId(error));
      setStatus("failed");
      return false;
    } finally {
      linkInFlight.current = false;
    }
  };

  return { status, errorTextId, link };
};
