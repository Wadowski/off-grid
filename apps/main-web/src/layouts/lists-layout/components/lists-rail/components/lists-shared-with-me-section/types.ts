// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListsOutletContext } from "../../../../../../lists/types.js";

export type ListsSharedWithMeSectionProps = {
  readonly shared: ListsOutletContext["shared"];
  readonly selectedListId: string | null;
};
