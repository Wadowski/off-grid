// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type EmptyStateIconTone = "accent" | "folder" | "plain";

export type EmptyStateIconProps = {
  readonly name: string;
  readonly tone: EmptyStateIconTone;
  readonly size: string;
  readonly tileSize: string;
};
