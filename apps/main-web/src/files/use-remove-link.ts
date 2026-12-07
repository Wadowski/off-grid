// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { useRef, useState } from "react";
import { REMOVE_LINK_ALREADY_GONE_STATUS, REMOVE_LINK_FAILED_TEXT_ID } from "./constants.js";
import { removeLink } from "./files-api.js";
import type {
  Drive,
  FileLink,
  RemoveLinkErrorTextId,
  RemoveLinkState,
  RemoveLinkStatus,
} from "./types.js";

export const useRemoveLink = (familyId: Drive["familyId"]): RemoveLinkState => {
  const [status, setStatus] = useState<RemoveLinkStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<RemoveLinkErrorTextId | null>(null);
  const inFlight = useRef(false);

  const remove = async (linkId: FileLink["id"]): Promise<boolean> => {
    if (inFlight.current) {
      return false;
    }
    inFlight.current = true;
    setStatus("pending");
    setErrorTextId(null);
    try {
      await removeLink(linkId, familyId);
      setStatus("idle");
      return true;
    } catch (error) {
      if (error instanceof ApiError && error.status === REMOVE_LINK_ALREADY_GONE_STATUS) {
        setStatus("idle");
        return true;
      }
      setStatus("failed");
      setErrorTextId(REMOVE_LINK_FAILED_TEXT_ID);
      return false;
    } finally {
      inFlight.current = false;
    }
  };

  return { status, errorTextId, remove };
};
