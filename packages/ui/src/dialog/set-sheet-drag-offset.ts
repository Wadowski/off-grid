// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const setSheetDragOffset = (
  dialog: HTMLDialogElement,
  offset: string | null,
  dragging: boolean,
): void => {
  dialog.style.transition = dragging ? "none" : "";
  dialog.style.transform = offset === null ? "" : `translateY(${offset})`;
};
