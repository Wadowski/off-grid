// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { ShareRow } from "./components/share-row/share-row.js";
import { ShareListSkeleton } from "./components/share-list-skeleton/share-list-skeleton.js";
import { shareListFailedStyle, shareListStyle } from "./styles.js";
import type { ShareListProps } from "../../types.js";

export const ShareList = ({ labels, sharing }: ShareListProps) => (
  <section style={shareListStyle} aria-labelledby="share-list-heading">
    <h3 id="share-list-heading">
      <Text variant="label" textId={labels.listHeading} />
    </h3>
    {sharing.loadStatus === "loading" ? <ShareListSkeleton /> : null}
    {sharing.loadStatus === "failed" ? (
      <div style={shareListFailedStyle}>
        <Text variant="error" textId={labels.listFailed} />
        <Button type="button" variant="ghost" size="small" onClick={sharing.reload}>
          <Text variant="action" textId={labels.retry} />
        </Button>
      </div>
    ) : null}
    {sharing.loadStatus === "ready" && sharing.shares.length === 0 ? (
      <Text variant="caption" textId={labels.listEmpty} />
    ) : null}
    {sharing.loadStatus === "ready"
      ? sharing.shares.map((share) => (
          <ShareRow
            key={share.sharedWithUserId}
            labels={labels}
            share={share}
            pending={sharing.pendingUserId === share.sharedWithUserId}
            onChangeLevel={sharing.changeLevel}
            onRemove={sharing.remove}
          />
        ))
      : null}
  </section>
);
