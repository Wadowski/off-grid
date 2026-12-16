// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { detailsBodyStyle, detailsPageBodyStyle } from "./event-details-body/styles.js";
import type { EventDetailsLayout } from "./types.js";

export const bodyStyleOf = (layout: EventDetailsLayout): CSSProperties =>
  layout === "page" ? detailsPageBodyStyle : detailsBodyStyle;
