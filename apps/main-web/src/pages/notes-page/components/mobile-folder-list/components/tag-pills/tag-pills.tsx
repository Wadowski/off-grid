// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FilterChip, Text } from "@offgrid/ui";
import { useNavigate } from "react-router-dom";
import { toNotesPath } from "../../../../../../notes/to-notes-path.js";
import { tagPillsStyle } from "./styles.js";
import type { TagPillsProps } from "./types.js";

export const TagPills = ({ owner, folder, tags, selectedTags }: TagPillsProps) => {
  const navigate = useNavigate();

  const toggle = (tag: string) => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter((selected) => selected !== tag)
      : [...selectedTags, tag];
    navigate(toNotesPath({ owner, folder, tags: next }));
  };

  return (
    <div style={tagPillsStyle} data-testid="note-tag-pills">
      {tags.map((item) => (
        <FilterChip
          key={item.tag}
          label={<Text variant="label" value={`#${item.tag}`} />}
          count={item.count}
          selected={selectedTags.includes(item.tag)}
          onToggle={() => toggle(item.tag)}
          data-testid={`note-tag-pill-${item.tag}`}
        />
      ))}
    </div>
  );
};
