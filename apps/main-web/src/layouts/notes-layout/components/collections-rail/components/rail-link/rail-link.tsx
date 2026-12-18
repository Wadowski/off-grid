// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailLink as SharedRailLink, type RailLinkProps as SharedRailLinkProps } from "@offgrid/ui";
import { Link } from "react-router-dom";

type RailLinkProps = Omit<SharedRailLinkProps, "renderLink"> & { readonly to: string };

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
