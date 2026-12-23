// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "../../../skeleton/skeleton.js";
import { suggestionLoadingStyle } from "./styles.js";

export const SuggestionLoading = () => (
  <div style={suggestionLoadingStyle} data-testid="suggestion-loading">
    <Skeleton variant="line" width="70%" />
    <Skeleton variant="line" width="52%" />
  </div>
);
