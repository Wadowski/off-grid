// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { subscribeNotesChanged } from "./subscribe-notes-changed.js";

export const useNotesChanged = (onChanged: () => void): void => {
  const latestListener = useRef(onChanged);
  latestListener.current = onChanged;
  useEffect(() => subscribeNotesChanged(() => latestListener.current()), []);
};
