// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { markdownComponents } from "./markdown-components.js";
import { markdownEmptyStyle, markdownPreviewStyle } from "./styles.js";
import { MarkdownTodoContext } from "./todo-context.js";
import type { MarkdownPreviewProps, MarkdownTodoContextValue } from "./types.js";

const toTodoContext = (
  content: string,
  todo: MarkdownPreviewProps["todo"],
): MarkdownTodoContextValue | null => (todo === undefined ? null : { content, ...todo });

export const MarkdownPreview = ({ content, todo }: MarkdownPreviewProps) =>
  content.trim() === "" ? (
    <Text variant="caption" textId="notes.editor.previewEmpty" style={markdownEmptyStyle} />
  ) : (
    <MarkdownTodoContext.Provider value={toTodoContext(content, todo)}>
      <div style={markdownPreviewStyle} data-testid="markdown-preview">
        <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {content}
        </Markdown>
      </div>
    </MarkdownTodoContext.Provider>
  );
