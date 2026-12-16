// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { EmptyStateActionProps } from "./components/empty-state-action/types.js";
import type { EmptyStateIconTone } from "./components/empty-state-icon/types.js";

export type EmptyStateHintVariant = "caption" | "body";

export type EmptyStateLayout = "centered" | "start";

export type EmptyStateProps = {
  readonly testId: string;
  readonly titleTextId: ParseKeys;
  readonly hintTextId?: ParseKeys;
  readonly hintVariant?: EmptyStateHintVariant;
  readonly iconName?: string | null;
  readonly iconTone?: EmptyStateIconTone;
  readonly iconSize?: string;
  readonly iconTileSize?: string;
  readonly action?: EmptyStateActionProps;
  readonly layout?: EmptyStateLayout;
  readonly padding?: string;
  readonly role?: "status";
};
