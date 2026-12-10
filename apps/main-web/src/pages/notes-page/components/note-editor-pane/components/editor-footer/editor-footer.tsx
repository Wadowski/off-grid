// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toShortDate } from "../../../../../../notes/to-short-date.js";
import { editorFooterStyle, editorFooterTagsStyle } from "./styles.js";
import type { EditorFooterProps } from "./types.js";

export const EditorFooter = ({ tags, createdAt }: EditorFooterProps) => {
  const { i18n } = useTranslation();
  return (
    <div style={editorFooterStyle} data-testid="editor-footer">
      <div style={editorFooterTagsStyle}>
        <Text variant="label" textId="notes.editor.tagsLabel" />
        {tags.map((tag) => (
          <Tag key={tag}>
            <Text variant="caption" value={`#${tag}`} />
          </Tag>
        ))}
      </div>
      <Text
        variant="caption"
        textId="notes.editor.created"
        values={{ date: toShortDate(createdAt, i18n.language) }}
      />
    </div>
  );
};
