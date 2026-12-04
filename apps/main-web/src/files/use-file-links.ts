// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { listFileLinks } from "./files-api.js";
import { toFilesErrorTextId } from "./to-files-error-text-id.js";
import type { AsyncStatus } from "../async-resource/types.js";
import type { FileEntry, FileLink, FileLinksState, FilesErrorTextId } from "./types.js";

export const useFileLinks = (
  fileId: FileEntry["id"] | null,
  enabled: boolean,
): FileLinksState => {
  const [links, setLinks] = useState<readonly FileLink[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [errorTextId, setErrorTextId] = useState<FilesErrorTextId | null>(null);
  const latestRequest = useRef(0);

  const load = useCallback(
    async (showLoading: boolean) => {
      if (fileId === null) {
        return;
      }
      const request = ++latestRequest.current;
      const isLatest = () => request === latestRequest.current;
      if (showLoading) {
        setStatus("loading");
        setErrorTextId(null);
      }
      try {
        const list = await listFileLinks(fileId);
        if (isLatest()) {
          setLinks(list);
          setStatus("ready");
          setErrorTextId(null);
        }
      } catch (error) {
        if (isLatest() && showLoading) {
          setErrorTextId(toFilesErrorTextId(error));
          setStatus("failed");
        }
      }
    },
    [fileId],
  );

  const refresh = useCallback(() => load(true), [load]);
  const refreshQuietly = useCallback(() => load(false), [load]);

  useEffect(() => {
    if (enabled) {
      void refresh();
    }
  }, [enabled, refresh]);

  return { links, status, errorTextId, refresh, refreshQuietly };
};
