// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext, useEffect } from "react";
import { PhoneChromeContext } from "./phone-chrome-context.js";

export const useHidePhoneChrome = (enabled: boolean): void => {
  const { setHidden } = useContext(PhoneChromeContext);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    setHidden(true);
    return () => setHidden(false);
  }, [enabled, setHidden]);
};
