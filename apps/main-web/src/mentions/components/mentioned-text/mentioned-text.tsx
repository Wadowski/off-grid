// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Fragment } from "react";
import { splitMentions } from "../../split-mentions.js";
import { MentionChip } from "../mention-chip/mention-chip.js";
import type { MentionedTextProps } from "./types.js";

export const MentionedText = ({ text, mentions }: MentionedTextProps) =>
  splitMentions(
    text,
    mentions.map((mention) => mention.displayName),
  ).map((segment, index) =>
    segment.kind === "mention" ? (
      <MentionChip key={index} name={segment.name} />
    ) : (
      <Fragment key={index}>{segment.value}</Fragment>
    ),
  );
