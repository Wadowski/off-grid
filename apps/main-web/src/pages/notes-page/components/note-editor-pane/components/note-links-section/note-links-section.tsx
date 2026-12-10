// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  CountPill,
  CrossFade,
  cssVar,
  EntityLinkList,
  MaterialIcon,
  Text,
} from "@offgrid/ui";
import { NOTE_LINKS_HEADING_ID, NOTE_LINKS_SECTION_ID } from "../../../../../../notes/links/constants.js";
import { RemoveLinkConfirmation } from "../../../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import { NoteLinksSkeleton } from "./components/note-links-skeleton/note-links-skeleton.js";
import {
  noteLinksErrorStyle,
  noteLinksHeadingStyle,
  noteLinksSectionStyle,
} from "./styles.js";
import type { NoteLinksSectionProps } from "./types.js";

export const NoteLinksSection = ({
  status,
  items,
  variant,
  retry,
  removeTarget,
  familyId,
  cancelRemove,
  onRemoved,
}: NoteLinksSectionProps) => (
  <section
    id={NOTE_LINKS_SECTION_ID}
    data-testid="note-links-section"
    style={noteLinksSectionStyle}
    aria-labelledby={NOTE_LINKS_HEADING_ID}
  >
    <div style={noteLinksHeadingStyle}>
      <MaterialIcon name="link" size="18px" color={cssVar("color-primary")} />
      <span id={NOTE_LINKS_HEADING_ID} tabIndex={-1}>
        <Text variant="action" textId="notes.links.heading" />
      </span>
      {status === "ready" && items.length > 0 && <CountPill count={items.length} />}
    </div>
    <CrossFade
      isLoading={status === "loading"}
      skeleton={<NoteLinksSkeleton variant={variant} />}
    >
      {status === "failed" && (
        <div role="alert" style={noteLinksErrorStyle}>
          <Text variant="error" textId="notes.links.loadFailed" />
          <Button type="button" variant="ghost" onClick={retry} data-testid="note-links-retry">
            <Text variant="action" textId="notes.links.retry" />
          </Button>
        </div>
      )}
      {status === "ready" && items.length === 0 && (
        <div data-testid="note-links-empty">
          <Text variant="body" textId="notes.links.empty" />
        </div>
      )}
      {status === "ready" && items.length > 0 && (
        <EntityLinkList items={items} variant={variant} />
      )}
      {removeTarget !== null && (
        <RemoveLinkConfirmation
          target={removeTarget}
          familyId={familyId}
          onCancel={cancelRemove}
          onRemoved={onRemoved}
        />
      )}
    </CrossFade>
  </section>
);
