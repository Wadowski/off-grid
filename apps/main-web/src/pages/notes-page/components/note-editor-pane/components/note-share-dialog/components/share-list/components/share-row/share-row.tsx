// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, Button, cssVar, MaterialIcon, Select, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { initialsOf } from "../../../../../../../../../../session/initials-of.js";
import { SHARE_LEVEL_SELECT_OPTIONS } from "../../../../constants.js";
import { shareRowNameStyle, shareRowStyle } from "./styles.js";
import type { ShareRowProps } from "./types.js";

export const ShareRow = ({ share, pending, onChangeLevel, onRemove }: ShareRowProps) => {
  const { t } = useTranslation();
  const name = share.sharedWithDisplayName;
  return (
    <div style={shareRowStyle} data-testid="share-row" data-user-id={share.sharedWithUserId}>
      <Avatar initials={initialsOf(name)} size="2rem" />
      <div style={shareRowNameStyle}>
        <Text variant="body" value={name} />
      </div>
      <Select
        labelTextId="notes.share.levelLabel"
        options={SHARE_LEVEL_SELECT_OPTIONS}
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
        aria-label={t("notes.share.remove", { name })}
        onClick={() => onRemove(share.sharedWithUserId)}
      >
        <MaterialIcon name="close" size="20px" color={cssVar("color-muted")} />
      </Button>
    </div>
  );
};
