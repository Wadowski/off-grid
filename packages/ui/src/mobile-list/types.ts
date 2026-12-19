// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties, ReactNode } from "react";

export type MobileListLinkRenderProps = {
  readonly style: CSSProperties;
  readonly "data-testid": string;
  readonly children: ReactNode;
};

export type MobileListRenderLink = (to: string, props: MobileListLinkRenderProps) => ReactNode;
