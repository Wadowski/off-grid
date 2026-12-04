// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { RouteMotionLink } from "../../../../route-transitions/route-motion-link/route-motion-link.js";
import { backLinkStyle } from "./styles.js";
import type { BackLinkProps } from "./types.js";

export const BackLink = ({ to, parentName }: BackLinkProps) => (
  <RouteMotionLink motion="slide-back" to={to} style={backLinkStyle} data-testid="files-back-link">
    <MaterialIcon name="arrow_back" size="20px" color={cssVar("color-primary")} />
    <Text variant="label" element="span" textId="files.folder.back" values={{ name: parentName }} />
  </RouteMotionLink>
);
