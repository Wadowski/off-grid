// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { NoteTitleProps } from "./types.js";

export const NoteTitle = ({ title }: NoteTitleProps) =>
  title.length === 0 ? (
    <Text variant="action" textId="notes.mobile.untitled" />
  ) : (
    <Text variant="action" value={title} />
  );
