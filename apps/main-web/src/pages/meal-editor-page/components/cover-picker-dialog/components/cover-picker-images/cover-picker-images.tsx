// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { CoverThumbnail } from "../cover-thumbnail/cover-thumbnail.js";
import { pickerGridStyle } from "./styles.js";
import type { CoverPickerImagesProps } from "./types.js";

export const CoverPickerImages = ({
  images,
  selected,
  settled,
  hasMore,
  loadingMore,
  onSelect,
  onLoadMore,
}: CoverPickerImagesProps) => (
  <>
    <div style={pickerGridStyle}>
      {images.map((file) => (
        <CoverThumbnail
          key={file.id}
          file={file}
          selected={file.id === selected}
          onSelect={() => onSelect(file.id)}
        />
      ))}
    </div>
    {settled && !hasMore && images.length === 0 ? (
      <Text variant="body" textId="food.coverPhoto.noImages" />
    ) : null}
    {hasMore ? (
      <Button
        variant="secondary"
        size="small"
        state={loadingMore ? "loading" : "idle"}
        data-testid="cover-picker-load-more"
        onClick={onLoadMore}
      >
        <Text variant="action" textId="food.coverPhoto.loadMore" />
      </Button>
    ) : null}
    <Text variant="caption" textId="food.coverPhoto.onlyImages" />
  </>
);
