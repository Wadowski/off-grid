// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isNewerVersionAvailable = (pinnedVersion: number, latestVersion: number): boolean =>
  latestVersion > pinnedVersion;
