// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Components } from "react-markdown";
import { BlockedImage } from "./components/blocked-image/blocked-image.js";
import { SafeLink } from "./components/safe-link/safe-link.js";
import { MarkdownListItem } from "./components/markdown-list-item/markdown-list-item.js";
import { MentionText } from "./components/mention-text/mention-text.js";
import {
  markdownCodeBlockStyle,
  markdownHeadingStyle,
  markdownInlineCodeStyle,
  markdownListStyle,
  markdownParagraphStyle,
  markdownQuoteStyle,
} from "./styles.js";

export const markdownComponents: Components = {
  h1: ({ children }) => (
    <h1 style={markdownHeadingStyle}>
      <MentionText>{children}</MentionText>
    </h1>
  ),
  h2: ({ children }) => (
    <h2 style={markdownHeadingStyle}>
      <MentionText>{children}</MentionText>
    </h2>
  ),
  h3: ({ children }) => (
    <h3 style={markdownHeadingStyle}>
      <MentionText>{children}</MentionText>
    </h3>
  ),
  p: ({ children }) => (
    <p style={markdownParagraphStyle}>
      <MentionText>{children}</MentionText>
    </p>
  ),
  blockquote: ({ children }) => (
    <blockquote style={markdownQuoteStyle}>
      <MentionText>{children}</MentionText>
    </blockquote>
  ),
  ul: ({ children }) => <ul style={markdownListStyle}>{children}</ul>,
  ol: ({ children }) => <ol style={markdownListStyle}>{children}</ol>,
  li: ({ children, node }) => (
    <MarkdownListItem sourceLine={node?.position?.start.line}>{children}</MarkdownListItem>
  ),
  code: ({ children }) => <code style={markdownInlineCodeStyle}>{children}</code>,
  pre: ({ children }) => <pre style={markdownCodeBlockStyle}>{children}</pre>,
  a: ({ href, children }) => <SafeLink href={href}>{children}</SafeLink>,
  img: ({ alt }) => <BlockedImage alt={alt} />,
};
