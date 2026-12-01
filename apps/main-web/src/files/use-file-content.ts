// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { getContentTicketUrl } from "./files-api.js";
import { toFilesErrorTextId } from "./to-files-error-text-id.js";
import { toPreviewKind } from "./to-preview-kind.js";
import type { FileContent, FileContentState, RegularFileEntry } from "./types.js";

export const useFileContent = (file: RegularFileEntry): FileContent => {
  const [state, setState] = useState<FileContentState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    const kind = toPreviewKind(file.mimeType);
    if (kind === null) {
      setState({ status: "unsupported" });
      return undefined;
    }
    setState({ status: "loading" });
    getContentTicketUrl(file.id, { disposition: "inline" })
      .then((src) => {
        if (isCurrent) {
          setState({ status: "ready", kind, src });
        }
      })
      .catch((error: unknown) => {
        if (isCurrent) {
          setState({ status: "failed", errorTextId: toFilesErrorTextId(error) });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [file.id, file.mimeType, attempt]);

  const retry = useCallback(() => setAttempt((previous) => previous + 1), []);
  const reportFailure = useCallback(
    () => setState({ status: "failed", errorTextId: "files.errors.failed" }),
    [],
  );

  return { state, retry, reportFailure };
};
