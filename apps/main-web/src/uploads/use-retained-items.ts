// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";

export const useRetainedItems = <Item>(items: readonly Item[]): readonly Item[] => {
  const [retained, setRetained] = useState(items);
  if (items.length > 0 && items !== retained) {
    setRetained(items);
  }
  return items.length > 0 ? items : retained;
};
