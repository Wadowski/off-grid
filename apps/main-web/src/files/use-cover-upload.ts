// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useState } from "react";
import { COVER_UPLOAD_NAME_ATTEMPTS } from "./constants.js";
import { isCoverImage } from "./is-cover-image.js";
import { toCoverUploadErrorTextId } from "./to-cover-upload-error-text-id.js";
import type { CoverUploadErrorTextId, CoverUploadState } from "./types.js";
import { uploadUnderFreeName } from "./upload-under-free-name.js";

export const useCoverUpload = (): CoverUploadState => {
  const [uploading, setUploading] = useState(false);
  const [errorTextId, setErrorTextId] = useState<CoverUploadErrorTextId | null>(null);

  const upload = useCallback(async (file: File) => {
    setErrorTextId(null);
    if (!isCoverImage(file.type)) {
      setErrorTextId("food.coverPhoto.unsupported");
      return null;
    }
    setUploading(true);
    try {
      const entry = await uploadUnderFreeName(file, COVER_UPLOAD_NAME_ATTEMPTS);
      return entry.id;
    } catch (error) {
      setErrorTextId(toCoverUploadErrorTextId(error));
      return null;
    } finally {
      setUploading(false);
    }
  }, []);

  return { uploading, errorTextId, upload };
};
