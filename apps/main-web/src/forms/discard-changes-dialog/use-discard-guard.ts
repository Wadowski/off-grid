// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import type { DiscardGuard, UseDiscardGuardOptions } from "./types.js";

export const useDiscardGuard = ({ dirty, close }: UseDiscardGuardOptions): DiscardGuard => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const keepEditing = (): void => setConfirmOpen(false);

  const requestClose = (): void => {
    if (dirty) {
      setConfirmOpen(true);
      return;
    }
    close();
  };

  const discard = (): void => {
    setConfirmOpen(false);
    close();
  };

  return { confirmOpen, requestClose, keepEditing, discard };
};
