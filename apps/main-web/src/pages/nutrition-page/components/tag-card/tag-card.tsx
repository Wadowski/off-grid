// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Tag, Text } from "@offgrid/ui";
import { useId } from "react";
import { tagCardEmptyStyle, tagCardHeadingStyle, tagCardTagsStyle } from "./styles.js";
import type { TagCardProps } from "./types.js";

export const TagCard = ({ headingTextId, emptyTextId, tags }: TagCardProps) => {
  const headingId = useId();

  return (
    <Card variant="outlined" labelledBy={headingId}>
      <h2 id={headingId} style={tagCardHeadingStyle}>
        <Text variant="brand" element="span" textId={headingTextId} />
      </h2>
      {tags.length === 0 ? (
        <Text variant="body" textId={emptyTextId} style={tagCardEmptyStyle} />
      ) : (
        <div style={tagCardTagsStyle}>
          {tags.map((tag) => (
            <Tag key={tag.id}>{tag.content}</Tag>
          ))}
        </div>
      )}
    </Card>
  );
};
