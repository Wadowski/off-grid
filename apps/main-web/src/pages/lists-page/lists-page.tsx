// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { PageColumn } from "../../layouts/page-column/page-column.js";

export const ListsPage = () => (
  <PageColumn>
    <section data-testid="lists-page">
      <Text variant="heading" textId="lists.heading" />
    </section>
  </PageColumn>
);
