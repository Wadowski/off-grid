// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useToast } from "../toasts/use-toast.js";
import { createFileLink } from "./files-api.js";
import { toLinkErrorTextId } from "./to-link-error-text-id.js";
import type {
  Drive,
  FileEntry,
  LinkableEvent,
  LinkErrorTextId,
  LinkFileToEventState,
  LinkFileToEventStatus,
} from "./types.js";

export const useLinkFileToEvent = (
  fileId: FileEntry["id"],
  familyId: Drive["familyId"],
  onLinked: () => void,
): LinkFileToEventState => {
  const { showToast } = useToast();
  const [status, setStatus] = useState<LinkFileToEventStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<LinkErrorTextId | null>(null);

  const link = async (eventId: LinkableEvent["id"]): Promise<boolean> => {
    if (status === "linking") {
      return false;
    }
    setStatus("linking");
    setErrorTextId(null);
    try {
      await createFileLink(fileId, eventId, familyId);
      showToast({ tone: "success", textId: "files.links.picker.linked" });
      setStatus("idle");
      onLinked();
      return true;
    } catch (error) {
      setErrorTextId(toLinkErrorTextId(error));
      setStatus("failed");
      return false;
    }
  };

  return { status, errorTextId, link };
};
