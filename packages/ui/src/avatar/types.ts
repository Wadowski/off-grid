// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type AvatarProps = {
  readonly initials: string;
  readonly size?: string;
  readonly label?: string;
  readonly outlined?: boolean;
  readonly tone?: "soft" | "solid";
};
