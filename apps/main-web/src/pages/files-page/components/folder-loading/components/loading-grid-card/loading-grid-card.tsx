// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_CARD_MEDIA_MIN_HEIGHT, Skeleton } from "@offgrid/ui";
import { loadingGridCardBodyStyle, loadingGridCardStyle } from "./styles.js";

export const LoadingGridCard = () => (
  <div style={loadingGridCardStyle}>
    <Skeleton variant="block" width="100%" height={FILE_CARD_MEDIA_MIN_HEIGHT} />
    <div style={loadingGridCardBodyStyle}>
      <Skeleton variant="line" width="70%" height="0.875rem" />
      <Skeleton variant="line" width="40%" height="0.75rem" />
    </div>
  </div>
);
