// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../../mobile-list/types.js";

export type SharedItemRowLabels = {
  readonly untitled: ParseKeys;
};

export type SharedItemRowProps = {
  readonly labels: SharedItemRowLabels;
  readonly testId: string;
  readonly to: string;
  readonly renderLink: MobileListRenderLink;
  readonly title: string;
  readonly excerpt: string;
  readonly dateLabel: string;
  readonly access: ReactNode;
};
