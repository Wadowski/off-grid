// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListExcerpt } from "../../../mobile-list/components/mobile-list-excerpt/mobile-list-excerpt.js";
import { MobileListTitle } from "../../../mobile-list/components/mobile-list-title/mobile-list-title.js";
import { Text } from "../../../text/text.js";
import {
  sharedItemRowDateStyle,
  sharedItemRowMetaStyle,
  sharedItemRowStyle,
  sharedItemRowTextStyle,
} from "./styles.js";
import type { SharedItemRowProps } from "./types.js";

export const SharedItemRow = ({
  labels,
  testId,
  to,
  renderLink,
  title,
  excerpt,
  dateLabel,
  access,
}: SharedItemRowProps) =>
  renderLink(to, {
    style: sharedItemRowStyle,
    "data-testid": testId,
    children: (
      <div style={sharedItemRowTextStyle}>
        <div style={sharedItemRowMetaStyle}>
          <MobileListTitle title={title} untitledTextId={labels.untitled} />
          <Text variant="caption" value={dateLabel} style={sharedItemRowDateStyle} />
        </div>
        <MobileListExcerpt excerpt={excerpt} />
        {access}
      </div>
    ),
  });
