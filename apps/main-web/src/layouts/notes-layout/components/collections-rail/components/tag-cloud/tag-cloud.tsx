// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, CountPill, Tag, Text } from "@offgrid/ui";
import { useState } from "react";
import { Link } from "react-router-dom";
import { TAG_CLOUD_LIMIT } from "../../../../../../notes/constants.js";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { RailError } from "../rail-error/rail-error.js";
import { RailSection } from "../rail-section/rail-section.js";
import { tagCloudChipsStyle, tagCloudChipLinkStyle } from "./styles.js";
import type { TagCloudProps } from "./types.js";

export const TagCloud = ({ owner, folder, tags, status, activeTags, onRetry }: TagCloudProps) => {
  const [expanded, setExpanded] = useState(false);
  const visibleTags = expanded ? tags : tags.slice(0, TAG_CLOUD_LIMIT);
  const hiddenCount = tags.length - visibleTags.length;

  return (
    <RailSection
      icon="sell"
      heading={<Text variant="label" element="span" textId="notes.rail.tags" />}
      testId="rail-tags"
      count={status === "ready" ? tags.length : undefined}
    >
      {status === "failed" ? <RailError onRetry={onRetry} /> : null}
      {status === "ready" && tags.length === 0 ? (
        <Text variant="caption" textId="notes.rail.tagsEmpty" />
      ) : null}
      {status === "ready" && tags.length > 0 ? (
        <div style={tagCloudChipsStyle}>
          {visibleTags.map(({ tag, count }) => (
            <Link
              key={tag}
              to={toNotesPath({ owner, folder, tags: [tag] })}
              style={tagCloudChipLinkStyle}
              data-testid="rail-tag"
              aria-current={activeTags.includes(tag) ? "true" : undefined}
            >
              <Tag tone={activeTags.includes(tag) ? "accent" : "neutral"}>
                <Text variant="caption" element="span" value={`#${tag}`} />
              </Tag>
              <CountPill count={count} />
            </Link>
          ))}
          {hiddenCount > 0 || expanded ? (
            <Button
              variant="ghost"
              size="small"
              onClick={() => setExpanded((current) => !current)}
              aria-expanded={expanded}
              data-testid="rail-tags-toggle"
            >
              {expanded ? (
                <Text variant="action" textId="notes.rail.showFewerTags" />
              ) : (
                <Text
                  variant="action"
                  textId="notes.rail.showMoreTags"
                  values={{ count: hiddenCount }}
                />
              )}
            </Button>
          ) : null}
        </div>
      ) : null}
    </RailSection>
  );
};
