// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import type { ListEventButtonProps } from "./types.js";

export const ListEventButton = ({
  variant,
  fullWidth,
  isPreparing,
  onCreate,
}: ListEventButtonProps) => (
  <Button
    type="button"
    variant={variant}
    fullWidth={fullWidth}
    state={isPreparing ? "loading" : "idle"}
    onClick={onCreate}
    data-testid="list-create-event"
  >
    <Text variant="action" textId="lists.event.action" />
  </Button>
);
