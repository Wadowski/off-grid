// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkList } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useMinimumSkeletonTime } from "../../../../async-resource/use-minimum-skeleton-time.js";
import { toEntityLinkItems } from "../../../../files/to-entity-link-items.js";
import { FileLinksEmpty } from "../file-links-empty/file-links-empty.js";
import { FileLinksFailed } from "./components/file-links-failed/file-links-failed.js";
import { FileLinksSkeleton } from "./components/file-links-skeleton/file-links-skeleton.js";
import { fileLinksStyle } from "./styles.js";
import type { FileLinksProps } from "./types.js";

export const FileLinks = ({ links, variant, onOpenEvent }: FileLinksProps) => {
  const { t } = useTranslation();
  const shownStatus = useMinimumSkeletonTime(links.status);
  if (shownStatus === "loading") {
    return <FileLinksSkeleton />;
  }
  if (shownStatus === "failed") {
    return <FileLinksFailed onRetry={links.refresh} />;
  }
  const items = toEntityLinkItems(links.links, onOpenEvent);
  if (items.length === 0) {
    return <FileLinksEmpty />;
  }
  return (
    <section
      style={fileLinksStyle}
      aria-label={t("files.details.links.label")}
      data-testid="file-links"
    >
      <EntityLinkList items={items} variant={variant} />
    </section>
  );
};
