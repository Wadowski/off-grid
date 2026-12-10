// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { clearSaveTimer } from "./clear-save-timer.js";
import { runNoteSave } from "./run-note-save.js";
import type { NoteSaveDeps } from "../types.js";

export const flushNoteSave = (deps: NoteSaveDeps): void => {
  clearSaveTimer(deps.store);
  void runNoteSave(deps);
};
