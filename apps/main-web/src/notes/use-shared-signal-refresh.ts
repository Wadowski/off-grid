// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";

export const useSharedSignalRefresh = (signalCount: number, refresh: () => void): void => {
  const seenCount = useRef(signalCount);

  useEffect(() => {
    if (seenCount.current === signalCount) {
      return;
    }
    seenCount.current = signalCount;
    refresh();
  }, [signalCount, refresh]);
};
