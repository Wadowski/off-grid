// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { railLinkCountStyle, railLinkStyle, railLinkLabelStyle } from "./styles.js";
import type { RailLinkProps } from "./types.js";

export const RailLink = ({ to, icon, selected, count, children, testId }: RailLinkProps) => (
  <Link
    to={to}
    style={railLinkStyle(selected)}
    aria-current={selected ? "page" : undefined}
    data-testid={testId}
  >
    <MaterialIcon
      name={icon}
      size="18px"
      color={selected ? cssVar("color-accent-fg") : cssVar("color-muted")}
    />
    <span style={railLinkLabelStyle}>{children}</span>
    {count === undefined ? null : (
      <span style={railLinkCountStyle(selected)}>{count}</span>
    )}
  </Link>
);
