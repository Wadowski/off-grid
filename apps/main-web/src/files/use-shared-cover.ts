// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { getSharedCoverUrl } from "./files-api.js";
import type { SharedCover, SharedCoverState } from "./types.js";

export const useSharedCover = (fileId: string | null): SharedCover => {
  const [state, setState] = useState<SharedCoverState>({ status: "loading" });

  useEffect(() => {
    if (fileId === null) {
      setState({ status: "none" });
      return undefined;
    }
    const request = new AbortController();
    setState({ status: "loading" });
    getSharedCoverUrl(fileId, request.signal)
      .then((src) => {
        if (!request.signal.aborted) {
          setState({ status: "ready", src });
        }
      })
      .catch(() => {
        if (!request.signal.aborted) {
          setState({ status: "unavailable" });
        }
      });
    return () => request.abort();
  }, [fileId]);

  const reportFailure = useCallback(() => setState({ status: "unavailable" }), []);

  return { state, reportFailure };
};
