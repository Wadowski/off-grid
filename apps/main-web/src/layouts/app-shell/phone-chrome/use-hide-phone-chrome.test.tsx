// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { useContext, useState, type ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { PhoneChromeContext } from "./phone-chrome-context.js";
import { useHidePhoneChrome } from "./use-hide-phone-chrome.js";

const Wrapper = ({ children }: { children: ReactNode }) => {
  const [hidden, setHidden] = useState(false);
  return (
    <PhoneChromeContext.Provider value={{ hidden, setHidden }}>
      {children}
    </PhoneChromeContext.Provider>
  );
};

const useObservedChrome = (enabled: boolean): boolean => {
  useHidePhoneChrome(enabled);
  return useContext(PhoneChromeContext).hidden;
};

describe("useHidePhoneChrome", () => {
  it("hides the chrome while enabled and restores it when disabled", () => {
    const { result, rerender } = renderHook(
      (enabled: boolean) => useObservedChrome(enabled),
      { wrapper: Wrapper, initialProps: true },
    );
    expect(result.current).toBe(true);
    act(() => rerender(false));
    expect(result.current).toBe(false);
  });

  it("leaves the chrome visible when never enabled", () => {
    const { result } = renderHook(() => useObservedChrome(false), { wrapper: Wrapper });
    expect(result.current).toBe(false);
  });
});
