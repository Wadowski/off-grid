// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FloatingPanel } from "@offgrid/ui";
import { useRef, useState } from "react";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { UploadQueueList } from "../../../../uploads/components/upload-queue-list/upload-queue-list.js";
import { UploadQueueLiveRegion } from "../../../../uploads/components/upload-queue-live-region/upload-queue-live-region.js";
import { isActiveUploadItem, useUploadQueueContext } from "../../../../uploads/index.js";
import { UploadQueuePanelHeader } from "./components/upload-queue-panel-header/upload-queue-panel-header.js";
import { uploadQueuePanelListStyle } from "./styles.js";
import type { ExpandChoice } from "./types.js";
import { toPanelSummary } from "./to-panel-summary.js";

const PANEL_LIST_ID = "upload-queue-panel-list";

export const UploadQueuePanel = () => {
  const queue = useUploadQueueContext();
  const isTabBarShown = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const newestId = queue.items.at(-1)?.id ?? null;
  const [choice, setChoice] = useState<ExpandChoice | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const choiceKey = newestId ?? "";
  const expanded = choice?.key === choiceKey ? choice.expanded : !isTabBarShown;
  const setExpanded = (next: boolean) => setChoice({ key: choiceKey, expanded: next });
  const activeCount = queue.items.filter(isActiveUploadItem).length;

  const collapse = () => {
    setExpanded(false);
    toggleRef.current?.focus();
  };

  const placement = isTabBarShown ? "sheet" : "corner";
  const shape = expanded ? "card" : "pill";
  const tone = isTabBarShown && !expanded ? "inverse" : "surface";

  return (
    <>
      <UploadQueueLiveRegion announcement={queue.announcement} />
      {queue.items.length === 0 ? null : (
        <FloatingPanel
          placement={placement}
          shape={shape}
          tone={tone}
          labelledBy="upload-queue-panel-title"
          onEscape={() => {
            if (expanded) {
              collapse();
            }
          }}
          testId="upload-queue-panel"
        >
          <UploadQueuePanelHeader
            summary={toPanelSummary(queue.items)}
            activeCount={activeCount}
            expanded={expanded}
            sheet={isTabBarShown}
            controlsId={PANEL_LIST_ID}
            isIdle={queue.isIdle}
            toggleRef={toggleRef}
            onToggle={() => setExpanded(!expanded)}
            onClose={queue.clearFinished}
          />
          {expanded ? (
            <div id={PANEL_LIST_ID} style={uploadQueuePanelListStyle}>
              <UploadQueueList
                items={queue.items}
                testIdPrefix="upload-queue-panel"
                isIdle={queue.isIdle}
                onClearFinished={queue.clearFinished}
                canRetry={queue.isRetryable}
                onRetry={queue.retry}
                onDismiss={queue.dismiss}
              />
            </div>
          ) : null}
        </FloatingPanel>
      )}
    </>
  );
};
