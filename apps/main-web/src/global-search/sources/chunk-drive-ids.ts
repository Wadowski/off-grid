// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const chunkDriveIds = (driveIds: readonly string[], size: number): string[][] =>
  Array.from({ length: Math.ceil(driveIds.length / size) }, (_batch, index) =>
    driveIds.slice(index * size, (index + 1) * size),
  );
