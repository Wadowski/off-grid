// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag } from "../tag/tag.js";
import { Text } from "../text/text.js";
import {
  versionDateStyle,
  versionHistoryHeadingStyle,
  versionHistoryListStyle,
  versionHistoryStyle,
  versionNameStyle,
  versionRowStyle,
} from "./styles.js";
import type { VersionHistoryProps, VersionRowProps } from "./types.js";

const VersionRow = ({ version }: VersionRowProps) => (
  <li className="og-divided-row" style={versionRowStyle}>
    <span style={versionNameStyle}>
      <Text
        variant="body"
        element="span"
        textId="food.mealVersions.version"
        values={{ number: version.number }}
      />
      <Text variant="caption" style={versionDateStyle} value={`· ${version.publishedAtLabel}`} />
    </span>
    {version.isCurrent ? (
      <Tag tone="accent">
        <Text variant="caption" textId="food.mealVersions.current" />
      </Tag>
    ) : null}
  </li>
);

export const VersionHistory = ({ versions }: VersionHistoryProps) => (
  <section aria-labelledby="version-history-heading" style={versionHistoryStyle}>
    <h2 id="version-history-heading" style={versionHistoryHeadingStyle}>
      <Text variant="brand" element="span" textId="food.mealVersions.heading" />
    </h2>
    {versions.length === 0 ? (
      <Text variant="body" textId="food.mealVersions.empty" />
    ) : (
      <ol style={versionHistoryListStyle}>
        {versions.map((version) => (
          <VersionRow key={version.id} version={version} />
        ))}
      </ol>
    )}
  </section>
);
