// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CountPill, MaterialIcon, cssVar } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { folderRowLabelStyle, folderRowStyle } from "./styles.js";
import type { FolderRowProps } from "./types.js";

export const FolderRow = ({ to, icon, label, count, testId }: FolderRowProps) => (
  <Link to={to} style={folderRowStyle} data-testid={testId}>
    <MaterialIcon name={icon} size="20px" color={cssVar("color-accent")} />
    <span style={folderRowLabelStyle}>{label}</span>
    {count === undefined ? null : <CountPill count={count} />}
    <MaterialIcon name="chevron_right" size="20px" color={cssVar("color-muted")} />
  </Link>
);
