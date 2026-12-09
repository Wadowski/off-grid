// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId } from "react";
import { TextFieldFrame } from "../text-field/text-field-frame.js";
import type { TextareaProps } from "./types.js";

const textareaClassName = (variant: NonNullable<TextareaProps["variant"]>, mono: boolean): string =>
  ["og-input", "og-textarea", variant === "bare" && "og-textarea-bare", mono && "og-textarea-mono"]
    .filter((className): className is string => typeof className === "string")
    .join(" ");

export const Textarea = ({
  label,
  error,
  id,
  variant = "default",
  mono = false,
  ...rest
}: TextareaProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <TextFieldFrame label={label} inputId={inputId} error={error}>
      {({ errorId, invalid }) => (
        <textarea
          id={inputId}
          className={textareaClassName(variant, mono)}
          aria-invalid={invalid}
          aria-describedby={errorId}
          {...rest}
        />
      )}
    </TextFieldFrame>
  );
};
