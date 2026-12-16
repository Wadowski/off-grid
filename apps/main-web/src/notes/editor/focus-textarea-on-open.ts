// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const focusTextareaOnOpen = (textarea: HTMLTextAreaElement | null): void => {
  textarea?.focus({ preventScroll: true });
};
