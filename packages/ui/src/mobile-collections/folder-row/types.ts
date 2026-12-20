// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { MobileListRenderLink } from "../../mobile-list/types.js";

export type FolderRowProps = {
  readonly to: string;
  readonly icon: string;
  readonly label: ReactNode;
  readonly count?: number;
  readonly testId: string;
  readonly renderLink: MobileListRenderLink;
};
