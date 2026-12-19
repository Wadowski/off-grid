// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile } from "../../../icon-tile/icon-tile.js";
import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { ProgressBar } from "../../../progress-bar/progress-bar.js";
import { Text } from "../../../text/text.js";
import {
  mobileListChecklistBodyStyle,
  mobileListChecklistPillStyle,
  mobileListChecklistRowStyle,
  mobileListChecklistTileSize,
} from "./styles.js";
import type { MobileListChecklistProgressProps } from "./types.js";

export const MobileListChecklistProgress = ({
  labelTextId,
  progressLabel,
  testId,
  progress,
}: MobileListChecklistProgressProps) => {
  const complete = progress.percent === 100;
  return (
    <div style={mobileListChecklistPillStyle} data-testid={testId}>
      <IconTile
        size={mobileListChecklistTileSize}
        shape="circle"
        background={complete ? cssVar("color-good") : cssVar("color-accent-soft")}
        color={complete ? cssVar("color-accent-fg") : cssVar("color-accent")}
      >
        <MaterialIcon name={complete ? "check" : "checklist"} size="14px" color="currentColor" />
      </IconTile>
      <div style={mobileListChecklistBodyStyle}>
        <div style={mobileListChecklistRowStyle}>
          <Text
            variant="caption"
            textId={labelTextId}
            values={{ done: progress.done, total: progress.total }}
          />
          <Text variant="caption" value={`${progress.percent}%`} />
        </div>
        <ProgressBar
          label={progressLabel}
          percent={progress.percent}
          tone={complete ? "good" : "accent"}
        />
      </div>
    </div>
  );
};
