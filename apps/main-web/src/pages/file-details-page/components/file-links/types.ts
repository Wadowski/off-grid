// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkMode, EntityLinkVariant } from "@offgrid/ui";
import type { Drive, FileEntry, FileLinksState } from "../../../../files/types.js";
import type { OpenList } from "../../../../lists/types.js";
import type { OpenNote } from "../../../../notes/types.js";

export type FileLinksProps = {
  readonly links: FileLinksState;
  readonly variant: EntityLinkVariant;
  readonly mode: EntityLinkMode;
  readonly fileId: FileEntry["id"];
  readonly familyId: Drive["familyId"] | undefined;
  readonly onOpenEvent: (eventId: string) => void;
  readonly onOpenNote: OpenNote;
  readonly onOpenList: OpenList;
};

export type FileLinksFailedProps = {
  readonly onRetry: () => Promise<void>;
};
