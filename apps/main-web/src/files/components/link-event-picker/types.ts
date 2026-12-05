// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive, FileEntry } from "../../types.js";

export type LinkEventPickerProps = {
  readonly fileId: FileEntry["id"];
  readonly familyId: Drive["familyId"];
  readonly linkedEventIds: ReadonlySet<string>;
  readonly onLinked: () => void;
  readonly onClose: () => void;
};

export type LinkEventPickerStatusKind = "loading" | "empty" | "emptySearch" | "failed";
