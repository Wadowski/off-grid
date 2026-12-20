// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { PageColumn } from "../../../page-column/page-column.js";
import { ListsSharedWithMeSection } from "../lists-rail/components/lists-shared-with-me-section/lists-shared-with-me-section.js";
import type { ListsPhoneFallbackProps } from "./types.js";

export const ListsPhoneFallback = ({ shared, selectedListId }: ListsPhoneFallbackProps) => (
  <PageColumn>
    <section data-testid="lists-page">
      <Text variant="heading" textId="lists.heading" />
      <ListsSharedWithMeSection shared={shared} selectedListId={selectedListId} />
    </section>
  </PageColumn>
);
