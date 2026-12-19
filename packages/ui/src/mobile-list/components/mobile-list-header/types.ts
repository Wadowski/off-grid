// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../types.js";

export type MobileListHeaderLabels = {
  readonly back: ParseKeys;
};

export type MobileListHeaderTestIds = {
  readonly header: string;
  readonly back: string;
};

export type MobileListHeaderProps = {
  readonly labels: MobileListHeaderLabels;
  readonly testIds: MobileListHeaderTestIds;
  readonly backTo: string;
  readonly renderLink: MobileListRenderLink;
  readonly title: ReactNode;
  readonly subtitle: ReactNode;
  readonly actions?: ReactNode;
};
