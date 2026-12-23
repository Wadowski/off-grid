// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { DriveNameProps } from "../../types.js";

export const DriveName = ({ drive }: DriveNameProps) =>
  drive.familyId === null ? (
    <Text variant="link" textId="food.coverPhoto.myFiles" />
  ) : (
    <Text variant="link" value={drive.name} />
  );
