// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FloatingPanel } from "@offgrid/ui";
import { useRef, useState } from "react";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { UploadQueueList } from "../../../../uploads/components/upload-queue-list/upload-queue-list.js";
import { UploadQueueLiveRegion } from "../../../../uploads/components/upload-queue-live-region/upload-queue-live-region.js";
import { isActiveUploadItem, useUploadQueueContext } from "../../../../uploads/index.js";
import { useExitingItems } from "../../../../uploads/use-exiting-items.js";
import { useRetainedItems } from "../../../../uploads/use-retained-items.js";
import { UploadQueuePanelHeader } from "./components/upload-queue-panel-header/upload-queue-panel-header.js";
import { uploadQueuePanelListStyle } from "./styles.js";
import type { ExpandChoice } from "./types.js";
import { toPanelSummary } from "./to-panel-summary.js";

const PANEL_LIST_ID = "upload-queue-panel-list";

export const UploadQueuePanel = () => {
  const queue = useUploadQueueContext();
  const isTabBarShown = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const { rows, removeExited } = useExitingItems(queue.items);
  const shownRows = useRetainedItems(rows);
  const newestId = shownRows.at(-1)?.id ?? null;
  const [choice, setChoice] = useState<ExpandChoice | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const choiceKey = newestId ?? "";
  const expanded = choice?.key === choiceKey ? choice.expanded : !isTabBarShown;
  const setExpanded = (next: boolean) => setChoice({ key: choiceKey, expanded: next });
  const activeCount = shownRows.filter(isActiveUploadItem).length;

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
      <FloatingPanel
        open={queue.items.length > 0}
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
          summary={toPanelSummary(shownRows)}
          activeCount={activeCount}
          expanded={expanded}
          sheet={isTabBarShown}
          controlsId={PANEL_LIST_ID}
          isIdle={queue.isIdle}
          toggleRef={toggleRef}
          onToggle={() => setExpanded(!expanded)}
          onClose={queue.clearFinished}
        />
        <div
          id={PANEL_LIST_ID}
          className="og-upload-queue-body"
          data-state={expanded ? "open" : "collapsed"}
          data-testid="upload-queue-panel-body"
          inert={!expanded}
        >
          <div className="og-upload-queue-body-inner">
            <div style={uploadQueuePanelListStyle}>
              <UploadQueueList
                items={shownRows}
                testIdPrefix="upload-queue-panel"
                isIdle={queue.isIdle}
                onClearFinished={queue.clearFinished}
                canRetry={queue.isRetryable}
                onRetry={queue.retry}
                onDismiss={queue.dismiss}
                onExited={removeExited}
              />
            </div>
          </div>
        </div>
      </FloatingPanel>
    </>
  );
};
