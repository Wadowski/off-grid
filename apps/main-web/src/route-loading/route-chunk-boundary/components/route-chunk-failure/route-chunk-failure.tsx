// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ChunkLoadFailed } from "../../../../errors/chunk-load-failed/chunk-load-failed.js";
import { isChunkLoadError } from "../../../is-chunk-load-error/is-chunk-load-error.js";
import { reloadDocument } from "./reload-document.js";
import type { FallbackProps } from "react-error-boundary";

export const RouteChunkFailure = ({ error }: FallbackProps) => {
  if (!isChunkLoadError(error)) {
    throw error;
  }
  return <ChunkLoadFailed onRetry={reloadDocument} />;
};
