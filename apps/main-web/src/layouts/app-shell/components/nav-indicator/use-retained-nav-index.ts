// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";

export const useRetainedNavIndex = (index: number): number => {
  const [retained, setRetained] = useState(Math.max(index, 0));

  if (index >= 0 && index !== retained) {
    setRetained(index);
  }

  return retained;
};
