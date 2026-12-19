// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MobileListLinkRenderProps } from "@offgrid/ui";
import { Link } from "react-router-dom";

export const renderMobileListLink = (to: string, props: MobileListLinkRenderProps) => (
  <Link to={to} {...props} />
);
