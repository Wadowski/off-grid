// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const MILLISECONDS_PATTERN = /^(\d+(?:\.\d+)?)ms$/;

export const toMilliseconds = (duration: string): number => {
  const match = MILLISECONDS_PATTERN.exec(duration);
  if (match === null) {
    throw new Error(`Expected a duration in milliseconds, got "${duration}"`);
  }
  return Number(match[1]);
};
