// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkList } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RemoveLinkConfirmation } from "../../../../files/components/remove-link-confirmation/remove-link-confirmation.js";
import type { RemoveLinkTarget } from "../../../../files/types.js";
import { toEntityLinkItems } from "../../../../relations/to-entity-link-items.js";
import { toLinkedIds } from "../../../../relations/to-linked-ids.js";
import { FileLinksEmpty } from "../file-links-empty/file-links-empty.js";
import { LinkAction } from "../../../../link-picker/components/link-action/link-action.js";
import { FileLinksFailed } from "./components/file-links-failed/file-links-failed.js";
import { FileLinksSkeleton } from "./components/file-links-skeleton/file-links-skeleton.js";
import { fileLinksStyle } from "./styles.js";
import type { FileLinksProps } from "./types.js";

export const FileLinks = ({
  links,
  variant,
  fileId,
  familyId,
  onOpenEvent,
  onOpenNote,
}: FileLinksProps) => {
  const { t } = useTranslation();
  const [removeTarget, setRemoveTarget] = useState<RemoveLinkTarget | null>(null);
  if (links.status === "loading") {
    return <FileLinksSkeleton />;
  }
  if (links.status === "failed") {
    return <FileLinksFailed onRetry={links.refresh} />;
  }
  const items = toEntityLinkItems(links.links, {
    openEvent: onOpenEvent,
    openNote: onOpenNote,
    requestRemove: familyId === undefined ? undefined : setRemoveTarget,
  });
  const removeConfirmation =
    removeTarget === null || familyId === undefined ? null : (
      <RemoveLinkConfirmation
        target={removeTarget}
        familyId={familyId}
        onCancel={() => setRemoveTarget(null)}
        onRemoved={() => {
          setRemoveTarget(null);
          void links.refreshQuietly();
        }}
      />
    );
  const addAction =
    familyId === undefined ? null : (
      <>
        <LinkAction
          testId="file-links-add-event"
          subject={{ type: "file", id: fileId }}
          targetType="calendar-event"
          familyId={familyId}
          linkedIds={toLinkedIds(links.links, "calendar-event")}
          onLinked={() => void links.refreshQuietly()}
        />
        <LinkAction
          testId="file-links-add-note"
          subject={{ type: "file", id: fileId }}
          targetType="note"
          familyId={familyId}
          linkedIds={toLinkedIds(links.links, "note")}
          onLinked={() => void links.refreshQuietly()}
        />
      </>
    );
  if (items.length === 0) {
    return (
      <>
        <FileLinksEmpty>{addAction}</FileLinksEmpty>
        {removeConfirmation}
      </>
    );
  }
  return (
    <section
      style={fileLinksStyle}
      aria-label={t("files.details.links.label")}
      data-testid="file-links"
    >
      {addAction}
      <EntityLinkList items={items} variant={variant} />
      {removeConfirmation}
    </section>
  );
};
