// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { markdownComponents } from "./markdown-components.js";
import { MentionNamesContext } from "./mention-names-context.js";
import { markdownEmptyStyle, markdownPreviewStyle } from "./styles.js";
import { MarkdownTodoContext } from "./todo-context.js";
import type { MarkdownPreviewProps } from "./types.js";

export const MarkdownPreview = ({ content, todo, mentionNames = [] }: MarkdownPreviewProps) =>
  content.trim() === "" ? (
    <Text variant="caption" textId="notes.editor.previewEmpty" style={markdownEmptyStyle} />
  ) : (
    <MarkdownTodoContext.Provider value={todo === undefined ? null : { content, ...todo }}>
      <MentionNamesContext.Provider value={mentionNames}>
        <div style={markdownPreviewStyle} data-testid="markdown-preview">
          <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {content}
          </Markdown>
        </div>
      </MentionNamesContext.Provider>
    </MarkdownTodoContext.Provider>
  );
