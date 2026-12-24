// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { ListsTrashList } from "../lists-trash-list/lists-trash-list.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";

export const ListsMobileTrash = () => (
  <ListsMobileScreen
    title={<Text variant="heading" textId="lists.rail.trash" />}
    testId="lists-mobile-trash"
  >
    <ListsTrashList showTitle={false} />
  </ListsMobileScreen>
);
