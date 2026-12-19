// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { Button } from "../../button/button.js";
import { Text } from "../../text/text.js";
import { RailError } from "../rail-error.js";
import { RailSection } from "../rail-section.js";
import { TagChip } from "./components/tag-chip/tag-chip.js";
import { tagCloudChipsStyle } from "./styles.js";
import type { TagCloudProps } from "./types.js";

export const TagCloud = ({
  labels,
  testIds,
  status,
  entries,
  limit,
  onRetry,
  renderLink,
}: TagCloudProps) => {
  const [expanded, setExpanded] = useState(false);
  const visibleEntries = expanded ? entries : entries.slice(0, limit);
  const hiddenCount = entries.length - visibleEntries.length;

  return (
    <RailSection
      icon="sell"
      heading={<Text variant="label" element="span" textId={labels.heading} />}
      testId={testIds.section}
      count={status === "ready" ? entries.length : undefined}
    >
      {status === "failed" ? <RailError onRetry={onRetry} /> : null}
      {status === "ready" && entries.length === 0 ? (
        <Text variant="caption" textId={labels.empty} />
      ) : null}
      {status === "ready" && entries.length > 0 ? (
        <div style={tagCloudChipsStyle}>
          {visibleEntries.map((entry) => (
            <TagChip key={entry.tag} entry={entry} testId={testIds.tag} renderLink={renderLink} />
          ))}
          {hiddenCount > 0 || expanded ? (
            <Button
              variant="ghost"
              size="small"
              onClick={() => setExpanded((current) => !current)}
              aria-expanded={expanded}
              data-testid={testIds.toggle}
            >
              {expanded ? (
                <Text variant="action" textId={labels.showFewer} />
              ) : (
                <Text variant="action" textId={labels.showMore} values={{ count: hiddenCount }} />
              )}
            </Button>
          ) : null}
        </div>
      ) : null}
    </RailSection>
  );
};
