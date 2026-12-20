// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailLink } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { toListsPath } from "../../../../../../lists/to-lists-path.js";
import type { ListsRailLinkProps } from "./types.js";

export const ListsRailLink = ({ view, ...props }: ListsRailLinkProps) => (
  <RailLink
    {...props}
    renderLink={({ children, ...linkProps }) => (
      <Link to={toListsPath({ view })} {...linkProps}>
        {children}
      </Link>
    )}
  />
);
