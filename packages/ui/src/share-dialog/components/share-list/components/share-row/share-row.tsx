// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar } from "../../../../../avatar/avatar.js";
import { Button } from "../../../../../button/button.js";
import { cssVar } from "../../../../../css-var.js";
import { initialsOf } from "../../../../../initials/initials-of.js";
import { MaterialIcon } from "../../../../../material-icon/material-icon.js";
import { Select } from "../../../../../select/select.js";
import { Text } from "../../../../../text/text.js";
import type { ShareRowProps } from "../../../../types.js";
import { shareRowNameStyle, shareRowStyle } from "./styles.js";

export const ShareRow = ({ labels, share, pending, onChangeLevel, onRemove }: ShareRowProps) => {
  const name = share.sharedWithDisplayName;
  const levelOptions = [
    { value: "view", labelTextId: labels.levelView },
    { value: "edit", labelTextId: labels.levelEdit },
  ];
  return (
    <div style={shareRowStyle} data-testid="share-row" data-user-id={share.sharedWithUserId}>
      <Avatar initials={initialsOf(name)} size="2rem" />
      <div style={shareRowNameStyle}>
        <Text variant="body" value={name} />
      </div>
      <Select
        labelTextId={labels.levelLabel}
        options={levelOptions}
        value={share.accessType}
        disabled={pending}
        onChange={(event) =>
          onChangeLevel(share.sharedWithUserId, event.target.value === "edit" ? "edit" : "view")
        }
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        disabled={pending}
        aria-label={labels.removeRowLabel(name)}
        onClick={() => onRemove(share.sharedWithUserId)}
      >
        <MaterialIcon name="close" size="20px" color={cssVar("color-muted")} />
      </Button>
    </div>
  );
};
