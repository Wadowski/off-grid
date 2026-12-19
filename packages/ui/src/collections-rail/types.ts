// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties, ReactNode } from "react";
import type { ParseKeys } from "i18next";

export type RailLinkRenderProps = {
  readonly style: CSSProperties;
  readonly "aria-current": "page" | undefined;
  readonly "data-testid": string | undefined;
  readonly children: ReactNode;
};

export type RailLinkProps = {
  readonly icon: string;
  readonly selected: boolean;
  readonly count?: number;
  readonly children: ReactNode;
  readonly testId?: string;
  readonly renderLink: (props: RailLinkRenderProps) => ReactNode;
};

export type RailSectionProps = {
  readonly icon: string;
  readonly heading: ReactNode;
  readonly count?: number;
  readonly countLabel?: ReactNode;
  readonly children: ReactNode;
  readonly testId?: string;
};

export type RailErrorProps = {
  readonly onRetry: () => void;
  readonly messageTextId?: ParseKeys;
  readonly testId?: string;
};

export type RailHeaderProps = {
  readonly onNewFolder?: () => void;
  readonly heading: ReactNode;
  readonly newFolderLabelTextId?: ParseKeys;
  readonly newFolderTitle?: string;
};

export type RailNewFolderButtonProps = {
  readonly onClick: () => void;
};

export type RailStatus = "loading" | "ready" | "failed";

export type RailLinkRenderer = (to: string, props: RailLinkRenderProps) => ReactNode;

export type RailSectionLink = {
  readonly key: string;
  readonly to: string;
  readonly icon: string;
  readonly selected: boolean;
  readonly count: number;
  readonly labelTextId: ParseKeys;
  readonly testId: string;
};
