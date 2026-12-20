// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { ListsSharedPane } from "../lists-shared-pane/lists-shared-pane.js";
import type { ListsMobileSharedProps } from "./types.js";

export const ListsMobileShared = ({ view, sharerId }: ListsMobileSharedProps) => {
  const { shared } = useOutletContext<ListsOutletContext>();
  const group = shared.groups.find((candidate) => candidate.sharedByUserId === sharerId);
  const title =
    group === undefined ? (
      <Text variant="heading" textId="lists.mobile.sharedHeading" />
    ) : (
      <Text variant="heading" value={group.sharedByDisplayName} />
    );

  return (
    <ListsMobileScreen title={title} testId="lists-mobile-shared">
      <ListsSharedPane view={view} sharerId={sharerId} selectedListId={null} />
    </ListsMobileScreen>
  );
};
