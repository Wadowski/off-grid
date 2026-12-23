// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toListPath } from "./to-list-path.js";
import type { OpenList } from "./types.js";

export const useOpenListRoute = (): OpenList => {
  const navigate = useNavigate();
  return useCallback((listId: string) => navigate(toListPath(listId)), [navigate]);
};
