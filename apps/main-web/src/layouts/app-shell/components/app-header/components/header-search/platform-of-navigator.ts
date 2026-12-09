// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NavigatorWithUserAgentData } from "./types.js";

export const platformOfNavigator = (): string => {
  const navigatorWithData = navigator as NavigatorWithUserAgentData;
  return navigatorWithData.userAgentData?.platform ?? navigator.platform;
};
