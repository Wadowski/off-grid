// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { getInlineFileUrl } from "../../../../../../files/files-api.js";
import { useImageUrl } from "../../../../../../files/use-image-url.js";
import { useIsVisible } from "../../../../../../media/use-is-visible.js";
import {
  pickerImageButtonSelectedStyle,
  pickerImageButtonStyle,
  pickerImageFrameStyle,
  pickerImageStyle,
} from "./styles.js";
import type { CoverThumbnailProps } from "./types.js";

export const CoverThumbnail = ({ file, selected, onSelect }: CoverThumbnailProps) => {
  const [ref, visible] = useIsVisible();
  const { state, reportFailure } = useImageUrl(visible ? file.id : null, getInlineFileUrl);

  return (
    <button
      type="button"
      className="og-focusable"
      aria-pressed={selected}
      style={selected ? pickerImageButtonSelectedStyle : pickerImageButtonStyle}
      onClick={onSelect}
      data-testid="cover-picker-image"
    >
      <span ref={ref} style={pickerImageFrameStyle}>
        {state.status === "ready" ? (
          <img src={state.src} alt="" style={pickerImageStyle} onError={reportFailure} />
        ) : (
          <MaterialIcon name="image" size="24px" color="currentColor" />
        )}
      </span>
      <Text variant="caption" value={file.name} />
    </button>
  );
};
