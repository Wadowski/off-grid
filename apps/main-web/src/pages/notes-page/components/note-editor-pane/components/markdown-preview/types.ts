// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type MarkdownTodoToggle = (todoIndex: number, checked: boolean) => void;

export type MarkdownTodoProps = {
  readonly enabled: boolean;
  readonly onToggle: MarkdownTodoToggle;
};

export type MarkdownTodoContextValue = MarkdownTodoProps & {
  readonly content: string;
};

export type MarkdownPreviewProps = {
  readonly content: string;
  readonly todo?: MarkdownTodoProps;
  readonly mentionNames?: readonly string[];
};
