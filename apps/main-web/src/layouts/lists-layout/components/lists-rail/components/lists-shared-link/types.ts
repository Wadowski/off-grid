// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListsSharedLinkProps = {
  readonly sharerId: string;
  readonly listId: string;
  readonly title: string;
  readonly canEdit: boolean;
  readonly selected: boolean;
};
