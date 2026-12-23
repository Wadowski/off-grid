// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";

export const useDialogSubmit = (submit: () => Promise<void>, onSubmitted: () => void) => {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const send = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await submit();
      onSubmitted();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return { saving, failed, send };
};
