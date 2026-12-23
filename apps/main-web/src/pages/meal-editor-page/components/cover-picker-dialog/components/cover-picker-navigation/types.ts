// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "../../../../../../files/types.js";
import type { CoverPickerFolder } from "../../types.js";

export type CoverPickerNavigationProps = {
  readonly drives: readonly Drive[];
  readonly drive: Drive | undefined;
  readonly trail: readonly CoverPickerFolder[];
  readonly folders: readonly CoverPickerFolder[];
  readonly onOpenDrive: (driveId: string) => void;
  readonly onOpenTrail: (trail: readonly CoverPickerFolder[]) => void;
};

export type DriveNameProps = {
  readonly drive: Drive;
};
