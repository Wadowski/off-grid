// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import type { ButtonStatusProps } from "./types.js";

export const ButtonStatus = ({ state }: ButtonStatusProps) => (
  <>
    {state === "loading" && (
      <span className="og-button-spinner" data-testid="button-spinner" aria-hidden="true" />
    )}
    {state === "saved" && (
      <span className="og-button-saved-mark" data-testid="button-saved-mark">
        <MaterialIcon name="check" size="18px" color="currentColor" />
      </span>
    )}
    {state !== "idle" && (
      <VisuallyHidden>
        <span role="status" aria-live="polite" data-testid="button-live-status">
          {state === "loading" && <Text variant="label" element="span" textId="button.saving" />}
          {state === "saved" && <Text variant="label" element="span" textId="button.saved" />}
        </span>
      </VisuallyHidden>
    )}
  </>
);
