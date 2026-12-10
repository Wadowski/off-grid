// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { NOTE_LINKS_SECTION_ID } from "../../../../../../notes/links/constants.js";
import type { BacklinksChipProps } from "./types.js";

export const BacklinksChip = ({ count, onActivate }: BacklinksChipProps) => (
  <Button
    type="button"
    variant="ghost"
    size="small"
    onClick={onActivate}
    aria-controls={NOTE_LINKS_SECTION_ID}
    data-testid="backlinks-chip"
  >
    <MaterialIcon name="link" size="16px" color={cssVar("color-primary")} />
    <Text variant="action" textId="notes.links.chip" values={{ count }} />
  </Button>
);
