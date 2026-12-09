// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text } from "@offgrid/ui";
import { searchDialogHintClassName } from "./styles.js";

export const SearchDialogHint = () => (
  <div className={searchDialogHintClassName} data-testid="search-dialog-hint">
    <MaterialIcon name="search" size="32px" color="currentColor" />
    <Text variant="subheading" textId="shell.search.hint.title" />
    <Text variant="body" textId="shell.search.hint.body" />
  </div>
);
