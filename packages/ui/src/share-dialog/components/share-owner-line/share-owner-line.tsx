// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { shareOwnerLineStyle } from "./styles.js";
import type { ShareOwnerLineProps } from "../../types.js";

export const ShareOwnerLine = ({ labels, isFamily, ownerLabel }: ShareOwnerLineProps) => (
  <div style={shareOwnerLineStyle} data-testid="share-owner-line">
    <MaterialIcon
      name={isFamily ? "family_restroom" : "person"}
      size="16px"
      color={cssVar("color-muted")}
    />
    {isFamily ? (
      ownerLabel === null ? (
        <Text variant="caption" textId={labels.ownerFamilyUnnamed} />
      ) : (
        <Text variant="caption" textId={labels.ownerFamily} values={{ name: ownerLabel }} />
      )
    ) : (
      <Text variant="caption" textId={labels.ownerPersonal} />
    )}
  </div>
);
