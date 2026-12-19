// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { RefObject } from "react";

export type ShareLevel = "view" | "edit";

export type ShareLoadStatus = "loading" | "ready" | "failed";

export type ShareEntry = {
  readonly sharedWithUserId: string;
  readonly sharedWithDisplayName: string;
  readonly accessType: ShareLevel;
};

export type ShareTarget = {
  readonly userId: string;
  readonly displayName: string;
};

export type SharesState = {
  readonly loadStatus: ShareLoadStatus;
  readonly shares: readonly ShareEntry[];
  readonly pendingUserId: string | null;
  readonly actionErrorTextId: ParseKeys | null;
  readonly reload: () => void;
  readonly share: (userId: string, level: ShareLevel) => Promise<boolean>;
  readonly changeLevel: (userId: string, level: ShareLevel) => void;
  readonly remove: (userId: string) => void;
};

export type ShareTargetsState = {
  readonly query: string;
  readonly setQuery: (query: string) => void;
  readonly status: ShareLoadStatus;
  readonly targets: readonly ShareTarget[];
  readonly nextCursor: string | null;
  readonly loadingMore: boolean;
  readonly loadMoreFailed: boolean;
  readonly loadMore: () => void;
  readonly retry: () => void;
};

export type ShareDialogTextLabels = {
  readonly title: ParseKeys;
  readonly close: ParseKeys;
  readonly ownerPersonal: ParseKeys;
  readonly ownerFamily: ParseKeys;
  readonly ownerFamilyUnnamed: ParseKeys;
  readonly addSection: ParseKeys;
  readonly searchLabel: ParseKeys;
  readonly searchPlaceholder: ParseKeys;
  readonly searchFailed: ParseKeys;
  readonly searchEmpty: ParseKeys;
  readonly loadMore: ParseKeys;
  readonly levelLabel: ParseKeys;
  readonly levelView: ParseKeys;
  readonly levelEdit: ParseKeys;
  readonly add: ParseKeys;
  readonly adding: ParseKeys;
  readonly listHeading: ParseKeys;
  readonly listFailed: ParseKeys;
  readonly listEmpty: ParseKeys;
  readonly retry: ParseKeys;
};

export type ShareDialogLabels = ShareDialogTextLabels & {
  readonly removeRowLabel: (name: string) => string;
};

export type ShareDialogProps = {
  readonly labels: ShareDialogLabels;
  readonly testId: string;
  readonly narrow: boolean;
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly isFamily: boolean;
  readonly ownerLabel: string | null;
  readonly search: ShareTargetsState;
  readonly sharing: SharesState;
  readonly onClose: () => void;
  readonly onDismissRequest: () => void;
  readonly onCloseButtonClick: () => void;
};

export type ShareOwnerLineProps = {
  readonly labels: Pick<
    ShareDialogTextLabels,
    "ownerPersonal" | "ownerFamily" | "ownerFamilyUnnamed"
  >;
  readonly isFamily: boolean;
  readonly ownerLabel: string | null;
};

export type ShareAddLabels = Pick<
  ShareDialogTextLabels,
  | "addSection"
  | "searchLabel"
  | "searchPlaceholder"
  | "searchFailed"
  | "searchEmpty"
  | "loadMore"
  | "levelLabel"
  | "levelView"
  | "levelEdit"
  | "add"
  | "adding"
  | "retry"
>;

export type ShareAddSectionProps = {
  readonly labels: ShareAddLabels;
  readonly search: ShareTargetsState;
  readonly sharing: SharesState;
};

export type ShareTargetResultsProps = {
  readonly labels: Pick<
    ShareDialogTextLabels,
    "searchFailed" | "searchEmpty" | "loadMore" | "retry"
  >;
  readonly search: ShareTargetsState;
  readonly chosenUserId: string | null;
  readonly onChoose: (target: ShareTarget) => void;
};

export type ShareListLabels = Pick<
  ShareDialogLabels,
  | "listHeading"
  | "listFailed"
  | "listEmpty"
  | "retry"
  | "levelLabel"
  | "levelView"
  | "levelEdit"
  | "removeRowLabel"
>;

export type ShareListProps = {
  readonly labels: ShareListLabels;
  readonly sharing: SharesState;
};

export type ShareRowProps = {
  readonly labels: Pick<
    ShareDialogLabels,
    "levelLabel" | "levelView" | "levelEdit" | "removeRowLabel"
  >;
  readonly share: ShareEntry;
  readonly pending: boolean;
  readonly onChangeLevel: (userId: string, level: ShareLevel) => void;
  readonly onRemove: (userId: string) => void;
};
