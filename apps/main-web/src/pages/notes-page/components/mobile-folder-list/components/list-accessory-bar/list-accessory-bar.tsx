// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { listAccessoryBarStyle } from "./styles.js";
import type { ListAccessoryBarProps } from "./types.js";

export const ListAccessoryBar = ({
  count,
  composable,
  composing,
  onCompose,
}: ListAccessoryBarProps) => (
  <div style={listAccessoryBarStyle} data-testid="list-accessory-bar">
    <div aria-live="polite" data-testid="list-note-count">
      <Text variant="caption" textId="notes.mobile.notesCount" values={{ count }} />
    </div>
    {composable ? (
      <Button
        variant="primary"
        size="icon"
        ariaLabelTextId="notes.mobile.compose"
        state={composing ? "loading" : "idle"}
        onClick={onCompose}
        data-testid="list-compose"
      >
        <MaterialIcon name="edit_square" size="22px" color="currentColor" />
      </Button>
    ) : null}
  </div>
);
