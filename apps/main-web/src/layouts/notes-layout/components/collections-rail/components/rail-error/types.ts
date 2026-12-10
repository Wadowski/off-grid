// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type RailErrorProps = {
  readonly onRetry: () => void;
  readonly messageTextId?: "notes.rail.loadFailed" | "notes.shared.loadFailed";
  readonly testId?: string;
};
