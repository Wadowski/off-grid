// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const joinDeviceLabel = (browser: string | null, system: string | null): string | null => {
  if (browser !== null && system !== null) {
    return `${browser} on ${system}`;
  }
  return browser ?? system;
};
