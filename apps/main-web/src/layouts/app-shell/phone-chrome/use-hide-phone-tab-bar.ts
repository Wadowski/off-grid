// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext, useEffect } from "react";
import { PhoneChromeContext } from "./phone-chrome-context.js";

export const useHidePhoneTabBar = (enabled: boolean): void => {
  const { setTabBarHidden } = useContext(PhoneChromeContext);

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    setTabBarHidden(true);
    return () => setTabBarHidden(false);
  }, [enabled, setTabBarHidden]);
};
