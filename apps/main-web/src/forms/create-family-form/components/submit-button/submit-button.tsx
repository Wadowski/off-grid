// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { createFamilySubmitStyle } from "./styles.js";
import type { SubmitButtonProps } from "./types.js";

export const SubmitButton = ({ status }: SubmitButtonProps) => (
  <div style={createFamilySubmitStyle}>
    <Button
      type="submit"
      fullWidth
      data-testid="create-family-submit"
      state={status === "submitting" ? "loading" : "idle"}
    >
      <Text variant="action" textId="families.submit" />
      <MaterialIcon name="arrow_forward" size="18px" color="currentColor" />
    </Button>
  </div>
);
