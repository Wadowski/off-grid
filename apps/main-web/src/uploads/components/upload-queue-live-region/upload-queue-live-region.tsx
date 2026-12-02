// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import type { UploadQueueLiveRegionProps } from "./types.js";

export const UploadQueueLiveRegion = ({ announcement }: UploadQueueLiveRegionProps) => {
  const startAnnouncement =
    announcement?.textId === "files.upload.announceStart" ? announcement : null;
  return (
    <div role="status" aria-live="polite" data-testid="upload-announcer">
      {startAnnouncement === null ? null : (
        <VisuallyHidden key={startAnnouncement.sequence}>
          <Text
            variant="caption"
            textId={startAnnouncement.textId}
            values={{ name: startAnnouncement.name }}
          />
        </VisuallyHidden>
      )}
    </div>
  );
};
