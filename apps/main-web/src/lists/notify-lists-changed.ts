// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listsChangedListeners } from "./lists-changed-listeners.js";

export const notifyListsChanged = (): void => {
  for (const listener of listsChangedListeners) {
    listener();
  }
};
