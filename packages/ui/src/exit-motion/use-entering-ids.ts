// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useLayoutEffect, useRef, useState } from "react";

export const useEnteringIds = (ids: readonly string[]) => {
  const knownIds = useRef<ReadonlySet<string> | null>(null);
  const [enteringIds, setEnteringIds] = useState<ReadonlySet<string>>(() => new Set());

  useLayoutEffect(() => {
    const previous = knownIds.current;
    knownIds.current = new Set(ids);
    if (previous === null || previous.size === 0) {
      return;
    }
    const added = ids.filter((id) => !previous.has(id));
    if (added.length > 0) {
      setEnteringIds((current) => new Set([...current, ...added]));
    }
  }, [ids]);

  const markEntered = useCallback((id: string) => {
    setEnteringIds((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }, []);

  return { enteringIds, markEntered };
};
