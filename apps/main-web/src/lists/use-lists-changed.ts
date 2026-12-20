// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { subscribeListsChanged } from "./subscribe-lists-changed.js";

export const useListsChanged = (onChanged: () => void): void => {
  const latestListener = useRef(onChanged);
  latestListener.current = onChanged;
  useEffect(() => subscribeListsChanged(() => latestListener.current()), []);
};
