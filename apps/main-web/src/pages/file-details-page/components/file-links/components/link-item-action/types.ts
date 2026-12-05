// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive, FileEntry } from "../../../../../../files/types.js";

export type LinkItemActionProps = {
  readonly fileId: FileEntry["id"];
  readonly familyId: Drive["familyId"];
  readonly linkedEventIds: ReadonlySet<string>;
  readonly fullWidth: boolean;
  readonly onLinked: () => void;
};
