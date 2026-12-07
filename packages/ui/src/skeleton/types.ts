// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type SkeletonVariant = "line" | "block" | "circle" | "avatar";

export type SkeletonVariantDefaults = {
  readonly width: string;
  readonly height: string;
  readonly radius: string;
};

export type SkeletonProps = {
  readonly variant?: SkeletonVariant;
  readonly width?: string;
  readonly height?: string;
  readonly testId?: string;
};
