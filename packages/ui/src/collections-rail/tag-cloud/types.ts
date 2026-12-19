// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { CSSProperties, ReactNode } from "react";
import type { RailStatus } from "../types.js";

export type TagCloudEntry = {
  readonly tag: string;
  readonly count: number;
  readonly to: string;
  readonly active: boolean;
};

export type TagCloudLabels = {
  readonly heading: ParseKeys;
  readonly empty: ParseKeys;
  readonly showFewer: ParseKeys;
  readonly showMore: ParseKeys;
};

export type TagCloudTestIds = {
  readonly section: string;
  readonly tag: string;
  readonly toggle: string;
};

export type TagCloudLinkRenderProps = {
  readonly style: CSSProperties;
  readonly "aria-current": "true" | undefined;
  readonly "data-testid": string;
  readonly children: ReactNode;
};

export type TagCloudLinkRenderer = (to: string, props: TagCloudLinkRenderProps) => ReactNode;

export type TagCloudProps = {
  readonly labels: TagCloudLabels;
  readonly testIds: TagCloudTestIds;
  readonly status: RailStatus;
  readonly entries: readonly TagCloudEntry[];
  readonly limit: number;
  readonly onRetry: () => void;
  readonly renderLink: TagCloudLinkRenderer;
};

export type TagChipProps = {
  readonly entry: TagCloudEntry;
  readonly testId: string;
  readonly renderLink: TagCloudLinkRenderer;
};
