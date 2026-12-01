// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useLayoutEffect, useRef } from "react";
import { NavigationType, useLocation, useNavigationType } from "react-router-dom";
import { restoreScrollWhenTall } from "./restore-scroll-when-tall.js";
import { saveScrollOf } from "./save-scroll-of.js";
import { savedScrollOf } from "./saved-scroll-of.js";

export const useScrollRestoration = () => {
  const { key } = useLocation();
  const navigationType = useNavigationType();
  const isRestoringRef = useRef(false);

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  useLayoutEffect(() => {
    if (navigationType !== NavigationType.Pop) {
      isRestoringRef.current = false;
      window.scrollTo(0, 0);
      return undefined;
    }
    isRestoringRef.current = true;
    return restoreScrollWhenTall(savedScrollOf(key) ?? 0, () => {
      isRestoringRef.current = false;
    });
  }, [key, navigationType]);

  useEffect(() => {
    const rememberScroll = () => {
      if (!isRestoringRef.current) {
        saveScrollOf(key, window.scrollY);
      }
    };
    window.addEventListener("scroll", rememberScroll, { passive: true });
    return () => window.removeEventListener("scroll", rememberScroll);
  }, [key]);
};
