// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { useToast } from "../toasts/use-toast.js";
import { useUploadQueueContext } from "./upload-queue-context/use-upload-queue-context.js";

export const useUploadToasts = (): void => {
  const { announcement } = useUploadQueueContext();
  const { showToast } = useToast();
  const handledSequenceRef = useRef(announcement?.sequence ?? 0);

  useEffect(() => {
    if (announcement === null || announcement.sequence === handledSequenceRef.current) {
      return;
    }
    handledSequenceRef.current = announcement.sequence;
    if (announcement.textId === "files.upload.announceDone") {
      showToast({
        tone: "success",
        textId: "files.upload.toastDone",
        values: { name: announcement.name },
      });
    }
    if (announcement.textId === "files.upload.announceFailed") {
      showToast({
        tone: "error",
        textId: "files.upload.toastFailed",
        values: { name: announcement.name },
        reasonTextId: announcement.reasonTextId ?? undefined,
      });
    }
  }, [announcement, showToast]);
};
