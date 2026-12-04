// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { KeyboardEvent } from "react";
import { useLayoutEffect, useRef } from "react";
import { moveFocusToMainIfInside } from "../exit-motion/move-focus-to-main-if-inside.js";
import { floatingPanelStyle } from "./styles.js";
import type { FloatingPanelProps } from "./types.js";
import { useExitPresence } from "../exit-motion/use-exit-presence.js";

export const FloatingPanel = ({
  placement,
  shape = "card",
  tone = "surface",
  open = true,
  labelledBy,
  onEscape,
  testId,
  children,
}: FloatingPanelProps) => {
  const panelRef = useRef<HTMLElement>(null);
  const isRendered = useExitPresence(open, panelRef);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!isRendered || panel === null) {
      return undefined;
    }
    return () => moveFocusToMainIfInside(panel);
  }, [isRendered]);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape" && onEscape !== undefined) {
      event.stopPropagation();
      onEscape();
    }
  };

  if (!isRendered) {
    return null;
  }

  return (
    <section
      ref={panelRef}
      role="region"
      aria-labelledby={labelledBy}
      style={floatingPanelStyle(placement, shape, tone)}
      onKeyDown={handleKeyDown}
      data-testid={testId}
      data-placement={placement}
      data-shape={shape}
      data-state={open ? "open" : "closed"}
      className="og-floating-panel"
    >
      {children}
    </section>
  );
};
