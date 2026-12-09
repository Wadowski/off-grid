// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { lazy } from "react";
import { loadSearchDialog } from "./load-search-dialog.js";

export const SearchDialogLazy = lazy(async () => {
  const searchDialogModule = await loadSearchDialog();
  return { default: searchDialogModule.SearchDialog };
});
