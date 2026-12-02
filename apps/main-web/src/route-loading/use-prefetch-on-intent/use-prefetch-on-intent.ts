// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect } from "react";
import { prefetchLinkTarget } from "../prefetch-link-target/prefetch-link-target.js";

export const usePrefetchOnIntent = (): void => {
  useEffect(() => {
    const handleIntent = (event: Event) => prefetchLinkTarget(event.target);
    document.addEventListener("mouseover", handleIntent);
    document.addEventListener("focusin", handleIntent);
    return () => {
      document.removeEventListener("mouseover", handleIntent);
      document.removeEventListener("focusin", handleIntent);
    };
  }, []);
};
