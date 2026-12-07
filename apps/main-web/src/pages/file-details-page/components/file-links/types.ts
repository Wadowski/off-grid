// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkVariant } from "@offgrid/ui";
import type { Drive, FileEntry, FileLinksState } from "../../../../files/types.js";

export type FileLinksProps = {
  readonly links: FileLinksState;
  readonly variant: EntityLinkVariant;
  readonly fileId: FileEntry["id"];
  readonly familyId: Drive["familyId"] | undefined;
  readonly onOpenEvent: (eventId: string) => void;
};

export type FileLinksFailedProps = {
  readonly onRetry: () => Promise<void>;
};
