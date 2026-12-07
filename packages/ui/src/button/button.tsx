// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { ButtonStatus } from "./components/button-status/button-status.js";
import {
  buttonAlignStyles,
  buttonBaseStyle,
  buttonDisabledStyle,
  buttonFullWidthStyle,
  buttonSizeStyles,
  buttonVariantStyles,
} from "./styles.js";
import type { ButtonProps, Translate } from "./types.js";

export const Button = ({
  variant = "primary",
  size = "medium",
  align = "center",
  fullWidth = false,
  type = "button",
  as: Element = "button",
  ariaLabelTextId,
  state = "idle",
  children,
  onClick,
  ...rest
}: ButtonProps) => {
  const { t } = useTranslation();
  const translate = t as unknown as Translate;
  const isBusy = state === "loading";

  return (
    <Element
      {...(Element === "button" ? { type } : {})}
      className="og-focusable og-button"
      data-state={state}
      style={{
        ...buttonBaseStyle,
        ...buttonVariantStyles[variant],
        ...buttonSizeStyles[size],
        ...buttonAlignStyles[align],
        ...(fullWidth ? buttonFullWidthStyle : {}),
        ...(rest.disabled === true ? buttonDisabledStyle : {}),
      }}
      {...rest}
      aria-busy={isBusy ? true : rest["aria-busy"]}
      aria-disabled={isBusy ? true : rest["aria-disabled"]}
      onClick={isBusy ? (event: MouseEvent) => event.preventDefault() : onClick}
      aria-label={ariaLabelTextId === undefined ? rest["aria-label"] : translate(ariaLabelTextId)}
    >
      <span className="og-button-content">
        <span className="og-button-label">{children}</span>
        <ButtonStatus state={state} />
      </span>
    </Element>
  );
};
