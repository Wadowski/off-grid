// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text, VisuallyHidden } from "@offgrid/ui";
import { renderMobileListLink } from "../../../../../notes-page/render-mobile-list-link.js";
import { LISTS_MOBILE_HEADER_TEST_IDS } from "../../../lists-mobile-screen/constants.js";
import {
  mobileDetailBackStyle,
  mobileDetailTitleStyle,
  mobileDetailTopBarStyle,
} from "./styles.js";
import type { MobileDetailTopBarProps } from "./types.js";

export const MobileDetailTopBar = ({ title, backTo, trailing }: MobileDetailTopBarProps) => (
  <header style={mobileDetailTopBarStyle} data-testid={LISTS_MOBILE_HEADER_TEST_IDS.header}>
    {renderMobileListLink(backTo, {
      style: mobileDetailBackStyle,
      "data-testid": LISTS_MOBILE_HEADER_TEST_IDS.back,
      children: (
        <>
          <MaterialIcon name="arrow_back" size="24px" color="currentColor" />
          <VisuallyHidden>
            <Text variant="action" textId="lists.mobile.back" />
          </VisuallyHidden>
        </>
      ),
    })}
    <div style={mobileDetailTitleStyle}>{title}</div>
    {trailing}
  </header>
);
