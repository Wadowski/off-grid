// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { MenuAction } from "@offgrid/ui";

export type MobileActionSheetProps = {
  readonly title: ParseKeys;
  readonly titleValues?: Record<string, string>;
  readonly items: readonly MenuAction[];
  readonly onClose: () => void;
  readonly testId: string;
  readonly itemTestId: (item: MenuAction) => string;
};
