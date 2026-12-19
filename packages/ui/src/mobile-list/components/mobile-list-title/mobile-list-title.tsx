// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "../../../text/text.js";
import type { MobileListTitleProps } from "./types.js";

export const MobileListTitle = ({ title, untitledTextId }: MobileListTitleProps) =>
  title.length === 0 ? (
    <Text variant="action" textId={untitledTextId} />
  ) : (
    <Text variant="action" value={title} />
  );
