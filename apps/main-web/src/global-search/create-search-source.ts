// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RegisteredSearchSource, SearchSource } from "./types.js";
import { loadRegisteredPage } from "./load-registered-page.js";

export const createSearchSource = <Raw>(source: SearchSource<Raw>): RegisteredSearchSource => ({
  id: source.id,
  labelTextId: source.labelTextId,
  open: source.open,
  load: (query, signal) => loadRegisteredPage(source, query, signal),
});
