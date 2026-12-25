// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Children, Fragment, type ReactNode } from "react";
import { splitMentions } from "../../../../../../../../mentions/split-mentions.js";
import { MentionChip } from "../../../../../../../../mentions/components/mention-chip/mention-chip.js";

export const mapMentionChildren = (children: ReactNode, names: readonly string[]): ReactNode => {
  if (names.length === 0) {
    return children;
  }
  return Children.toArray(children).map((child, index) =>
    typeof child === "string" ? (
      <Fragment key={index}>
        {splitMentions(child, names).map((segment, segmentIndex) =>
          segment.kind === "mention" ? (
            <MentionChip key={segmentIndex} name={segment.name} />
          ) : (
            <Fragment key={segmentIndex}>{segment.value}</Fragment>
          ),
        )}
      </Fragment>
    ) : (
      child
    ),
  );
};
