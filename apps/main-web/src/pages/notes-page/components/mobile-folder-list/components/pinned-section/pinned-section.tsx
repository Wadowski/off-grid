// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { SectionHeading } from "../../../../../../lists/section-heading/section-heading.js";
import { PinnedNoteCard } from "../pinned-note-card/pinned-note-card.js";
import { pinnedSectionStyle } from "./styles.js";
import type { PinnedSectionProps } from "./types.js";

export const PinnedSection = ({ owner, folder, notes }: PinnedSectionProps) => (
  <section style={pinnedSectionStyle} data-testid="pinned-section">
    <SectionHeading
      icon="push_pin"
      tone="accent"
      label={<Text variant="label" textId="notes.mobile.pinnedSection" />}
      trailing={
        <Text
          variant="caption"
          textId="notes.mobile.pinnedCount"
          values={{ count: notes.length }}
        />
      }
    />
    {notes.map((note) => (
      <PinnedNoteCard key={note.id} owner={owner} folder={folder} note={note} />
    ))}
  </section>
);
