// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListEventButtonProps = {
  readonly variant: "primary" | "ghost";
  readonly fullWidth?: boolean;
  readonly isPreparing: boolean;
  readonly onCreate: () => void;
};
