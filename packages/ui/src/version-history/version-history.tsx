// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag } from "../tag/tag.js";
import { Text } from "../text/text.js";
import type { VersionHistoryEntry, VersionHistoryProps } from "./types.js";

const VersionRow = ({ version }: { readonly version: VersionHistoryEntry }) => (
  <li style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
    <Text variant="body" textId="food.mealVersions.version" values={{ number: version.number }} />
    <Text variant="caption" value={version.publishedAtLabel} />
    {version.isCurrent ? (
      <Tag tone="accent">
        <Text variant="label" textId="food.mealVersions.current" />
      </Tag>
    ) : null}
  </li>
);

export const VersionHistory = ({ versions }: VersionHistoryProps) => (
  <section aria-labelledby="version-history-heading">
    <h2 id="version-history-heading">
      <Text variant="subheading" textId="food.mealVersions.heading" />
    </h2>
    {versions.length === 0 ? (
      <Text variant="body" textId="food.mealVersions.empty" />
    ) : (
      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
        {versions.map((version) => (
          <VersionRow key={version.id} version={version} />
        ))}
      </ol>
    )}
  </section>
);
