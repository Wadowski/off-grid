// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const APPLE_PLATFORM_PATTERN = /mac|iphone|ipad|ipod/i;

export const shortcutLabelFor = (platform: string): string =>
  APPLE_PLATFORM_PATTERN.test(platform) ? "⌘K" : "Ctrl K";
