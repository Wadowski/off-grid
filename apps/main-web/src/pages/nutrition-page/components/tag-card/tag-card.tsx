// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Tag, Text } from "@offgrid/ui";
import { useId } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { tagCardEmptyStyle, tagCardTagsStyle } from "./styles.js";
import type { TagCardProps } from "./types.js";

export const TagCard = ({ headingTextId, emptyTextId, tags, testId }: TagCardProps) => {
  const headingId = useId();

  return (
    <Card variant="outlined" labelledBy={headingId} testId={testId}>
      <MealCardHeading id={headingId} textId={headingTextId} />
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
