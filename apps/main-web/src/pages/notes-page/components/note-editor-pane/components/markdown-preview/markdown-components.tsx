// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Components } from "react-markdown";
import { Children } from "react";
import { isTaskInput } from "./is-task-input.js";
import { BlockedImage } from "./components/blocked-image/blocked-image.js";
import { SafeLink } from "./components/safe-link/safe-link.js";
import { TaskListItem } from "./components/task-list-item/task-list-item.js";
import {
  markdownCodeBlockStyle,
  markdownHeadingStyle,
  markdownInlineCodeStyle,
  markdownListStyle,
  markdownParagraphStyle,
  markdownQuoteStyle,
  markdownTaskListStyle,
} from "./styles.js";

export const markdownComponents: Components = {
  h1: ({ children }) => <h1 style={markdownHeadingStyle}>{children}</h1>,
  h2: ({ children }) => <h2 style={markdownHeadingStyle}>{children}</h2>,
  h3: ({ children }) => <h3 style={markdownHeadingStyle}>{children}</h3>,
  p: ({ children }) => <p style={markdownParagraphStyle}>{children}</p>,
  blockquote: ({ children }) => <blockquote style={markdownQuoteStyle}>{children}</blockquote>,
  ul: ({ children }) => <ul style={markdownListStyle}>{children}</ul>,
  ol: ({ children }) => <ol style={markdownListStyle}>{children}</ol>,
  li: ({ children }) => {
    const [first, ...rest] = Children.toArray(children);
    if (isTaskInput(first)) {
      return (
        <li style={markdownTaskListStyle}>
          <TaskListItem checked={first.props.checked === true}>{rest}</TaskListItem>
        </li>
      );
    }
    return <li>{children}</li>;
  },
  code: ({ children }) => <code style={markdownInlineCodeStyle}>{children}</code>,
  pre: ({ children }) => <pre style={markdownCodeBlockStyle}>{children}</pre>,
  a: ({ href, children }) => <SafeLink href={href}>{children}</SafeLink>,
  img: ({ alt }) => <BlockedImage alt={alt} />,
};
