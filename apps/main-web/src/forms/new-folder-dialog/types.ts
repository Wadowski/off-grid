// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { CreateFolderStatus, FilesErrorTextId } from "../../files/types.js";

export type NewFolderDialogProps = {
  readonly status: CreateFolderStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly create: (name: string) => Promise<boolean>;
  readonly onClose: () => void;
  readonly testId: string;
  readonly headingId: string;
  readonly description?: ReactNode;
};
