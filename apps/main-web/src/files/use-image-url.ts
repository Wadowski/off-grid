// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import type { ImageUrl, ImageUrlLoad, ImageUrlState } from "./types.js";

export const useImageUrl = (fileId: string | null, load: ImageUrlLoad): ImageUrl => {
  const [state, setState] = useState<ImageUrlState>({ status: "loading" });

  useEffect(() => {
    if (fileId === null) {
      setState({ status: "none" });
      return undefined;
    }
    const request = new AbortController();
    setState({ status: "loading" });
    load(fileId, request.signal)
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
  }, [fileId, load]);

  const reportFailure = useCallback(() => setState({ status: "unavailable" }), []);

  return { state, reportFailure };
};
