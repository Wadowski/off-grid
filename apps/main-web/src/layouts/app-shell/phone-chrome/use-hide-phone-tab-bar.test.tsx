// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { useContext, useState, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { PhoneChromeContext } from "./phone-chrome-context.js";
import { useHidePhoneTabBar } from "./use-hide-phone-tab-bar.js";

const Wrapper = ({ children }: { children: ReactNode }) => {
  const [tabBarHidden, setTabBarHidden] = useState(false);
  return (
    <PhoneChromeContext.Provider value={{ tabBarHidden, setTabBarHidden }}>
      {children}
    </PhoneChromeContext.Provider>
  );
};

const useObservedTabBar = (enabled: boolean): boolean => {
  useHidePhoneTabBar(enabled);
  return useContext(PhoneChromeContext).tabBarHidden;
};

describe("useHidePhoneTabBar", () => {
  it("hides the tab bar while enabled and restores it when disabled", () => {
    const { result, rerender } = renderHook((enabled: boolean) => useObservedTabBar(enabled), {
      wrapper: Wrapper,
      initialProps: true,
    });
    expect(result.current).toBe(true);
    act(() => rerender(false));
    expect(result.current).toBe(false);
  });

  it("leaves the tab bar visible when never enabled", () => {
    const { result } = renderHook(() => useObservedTabBar(false), { wrapper: Wrapper });
    expect(result.current).toBe(false);
  });
});
