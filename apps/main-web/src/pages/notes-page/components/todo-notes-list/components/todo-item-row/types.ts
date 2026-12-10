// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type TodoItemRowProps = {
  readonly text: string;
  readonly index: number;
  readonly pending: boolean;
  readonly onTick: (index: number) => void;
};
