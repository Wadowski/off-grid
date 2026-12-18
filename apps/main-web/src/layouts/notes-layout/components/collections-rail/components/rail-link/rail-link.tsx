// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailLink as SharedRailLink } from "@offgrid/ui";
import { Link } from "react-router-dom";
import type { RailLinkProps } from "./types.js";

export const RailLink = ({ to, ...props }: RailLinkProps) => (
  <SharedRailLink
    {...props}
    renderLink={({ children, ...linkProps }) => (
      <Link to={to} {...linkProps}>
        {children}
      </Link>
    )}
  />
);
