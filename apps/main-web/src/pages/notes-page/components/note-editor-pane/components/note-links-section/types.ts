// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EntityLinkItem, EntityLinkVariant } from "@offgrid/ui";
import type { AsyncStatus } from "../../../../../../async-resource/types.js";
import type { Drive, RemoveLinkTarget } from "../../../../../../files/types.js";

type NoteLinksSectionBaseProps = {
  readonly status: AsyncStatus;
  readonly items: readonly EntityLinkItem[];
  readonly variant: EntityLinkVariant;
  readonly retry: () => void;
};

export type NoteLinksSectionViewProps = NoteLinksSectionBaseProps & {
  readonly mode: "view";
};

export type NoteLinksSectionEditProps = NoteLinksSectionBaseProps & {
  readonly mode: "edit";
  readonly removeTarget: RemoveLinkTarget | null;
  readonly familyId: Drive["familyId"];
  readonly cancelRemove: () => void;
  readonly onRemoved: () => void;
  readonly linkAction: NoteLinkAction;
};

export type NoteLinksSectionProps = NoteLinksSectionViewProps | NoteLinksSectionEditProps;

export type NoteLinkAction = {
  readonly noteId: string;
  readonly familyId: Drive["familyId"];
  readonly linkedFileIds: ReadonlySet<string>;
  readonly linkedEventIds: ReadonlySet<string>;
  readonly onLinked: () => void;
};
