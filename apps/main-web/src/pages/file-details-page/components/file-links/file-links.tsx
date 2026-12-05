// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkList } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toLinkedEventIds } from "../../../../files/to-linked-event-ids.js";
import { toEntityLinkItems } from "../../../../files/to-entity-link-items.js";
import { FileLinksEmpty } from "../file-links-empty/file-links-empty.js";
import { LinkItemAction } from "./components/link-item-action/link-item-action.js";
import { FileLinksFailed } from "./components/file-links-failed/file-links-failed.js";
import { FileLinksSkeleton } from "./components/file-links-skeleton/file-links-skeleton.js";
import { fileLinksStyle } from "./styles.js";
import type { FileLinksProps } from "./types.js";

export const FileLinks = ({ links, variant, fileId, familyId, onOpenEvent }: FileLinksProps) => {
  const { t } = useTranslation();
  if (links.status === "loading") {
    return <FileLinksSkeleton />;
  }
  if (links.status === "failed") {
    return <FileLinksFailed onRetry={links.refresh} />;
  }
  const items = toEntityLinkItems(links.links, onOpenEvent);
  const addAction =
    familyId === undefined ? null : (
      <LinkItemAction
        fileId={fileId}
        familyId={familyId}
        linkedEventIds={toLinkedEventIds(links.links)}
        fullWidth={variant === "full"}
        onLinked={() => void links.refreshQuietly()}
      />
    );
  if (items.length === 0) {
    return <FileLinksEmpty>{addAction}</FileLinksEmpty>;
  }
  return (
    <section
      style={fileLinksStyle}
      aria-label={t("files.details.links.label")}
      data-testid="file-links"
    >
      {addAction}
      <EntityLinkList items={items} variant={variant} />
    </section>
  );
};
