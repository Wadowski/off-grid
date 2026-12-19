// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listPaneCardListStyle } from "./styles.js";
import type { ListPaneCardListProps } from "./types.js";

export const ListPaneCardList = ({ children }: ListPaneCardListProps) => (
  <ul style={listPaneCardListStyle}>{children}</ul>
);
