// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const dispatchCloseRequest = (dialog: HTMLDialogElement): boolean =>
  dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
