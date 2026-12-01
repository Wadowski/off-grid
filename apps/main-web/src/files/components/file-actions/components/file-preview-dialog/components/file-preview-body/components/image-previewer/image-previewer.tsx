// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { imagePreviewerStyle } from "./styles.js";
import type { PreviewerProps } from "../../types.js";

export const ImagePreviewer = ({ src, name, onFailure }: PreviewerProps) => (
  <img
    src={src}
    alt={name}
    onError={onFailure}
    style={imagePreviewerStyle}
    data-testid="file-preview-image"
  />
);
