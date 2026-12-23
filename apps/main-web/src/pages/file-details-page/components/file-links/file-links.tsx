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
import { toLinkTargetTypes } from "../../../../link-picker/to-link-target-types.js";
import { FileLinksFailed } from "./components/file-links-failed/file-links-failed.js";
import { FileLinksSkeleton } from "./components/file-links-skeleton/file-links-skeleton.js";
import { fileLinksStyle } from "./styles.js";
import type { FileLinksProps } from "./types.js";

export const FileLinks = ({
  links,
  variant,
  mode,
  fileId,
  familyId,
  onOpenEvent,
  onOpenNote,
  onOpenList,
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
    openList: onOpenList,
    requestRemove: mode === "edit" && familyId !== undefined ? setRemoveTarget : undefined,
  });
  const removeConfirmation =
    mode === "view" || removeTarget === null || familyId === undefined ? null : (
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
    mode === "view" || familyId === undefined ? null : (
      <LinkAction
        testId="file-links-add"
        subject={{ type: "file", id: fileId }}
        targetTypes={toLinkTargetTypes("file")}
        familyId={familyId}
        linkedIdsByType={{
          "calendar-event": toLinkedIds(links.links, "calendar-event"),
          file: toLinkedIds(links.links, "file"),
          note: toLinkedIds(links.links, "note"),
        }}
        onLinked={() => void links.refreshQuietly()}
      />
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
      <EntityLinkList items={items} variant={variant} mode={mode} />
      {removeConfirmation}
    </section>
  );
};
