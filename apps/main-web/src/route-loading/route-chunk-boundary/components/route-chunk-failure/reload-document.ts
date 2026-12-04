// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

// A failed dynamic import stays failed for the life of the document: the browser
// caches the failed module request, so importing the same chunk again does not
// fetch it. Only a fresh document can load the chunk again.
export const reloadDocument = (): void => {
  window.location.reload();
};
