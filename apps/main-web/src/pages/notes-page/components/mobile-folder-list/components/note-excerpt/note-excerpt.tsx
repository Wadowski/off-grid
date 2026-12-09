// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { noteExcerptStyle } from "./styles.js";
import type { NoteExcerptProps } from "./types.js";

export const NoteExcerpt = ({ excerpt }: NoteExcerptProps) => (
  <Text variant="body" value={excerpt} style={noteExcerptStyle} />
);
