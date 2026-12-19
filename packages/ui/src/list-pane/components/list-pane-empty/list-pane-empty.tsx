// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "../../../empty-state/empty-state.js";
import { listPaneEmptyPadding } from "./styles.js";
import type { ListPaneEmptyProps } from "./types.js";

export const ListPaneEmpty = ({ testId, titleTextId, hintTextId, action }: ListPaneEmptyProps) => (
  <EmptyState
    testId={testId}
    iconName={null}
    padding={listPaneEmptyPadding}
    titleTextId={titleTextId}
    hintTextId={hintTextId}
    action={action}
  />
);
