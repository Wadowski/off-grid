// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListHeader } from "@offgrid/ui";
import { renderMobileListLink } from "../../../notes-page/render-mobile-list-link.js";
import { LISTS_ROUTE_ROOT } from "../../../../lists/constants.js";
import { LISTS_MOBILE_HEADER_LABELS, LISTS_MOBILE_HEADER_TEST_IDS } from "./constants.js";
import { listsMobileScreenStyle } from "./styles.js";
import type { ListsMobileScreenProps } from "./types.js";

export const ListsMobileScreen = ({
  title,
  subtitle = null,
  backTo = LISTS_ROUTE_ROOT,
  testId,
  children,
}: ListsMobileScreenProps) => (
  <section style={listsMobileScreenStyle} data-testid={testId}>
    <MobileListHeader
      labels={LISTS_MOBILE_HEADER_LABELS}
      testIds={LISTS_MOBILE_HEADER_TEST_IDS}
      backTo={backTo}
      renderLink={renderMobileListLink}
      title={title}
      subtitle={subtitle}
    />
    {children}
  </section>
);
