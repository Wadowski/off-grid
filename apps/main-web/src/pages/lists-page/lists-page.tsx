// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { toListsSelection } from "../../lists/to-lists-selection.js";
import { toListsView } from "../../lists/to-lists-view.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { useParams } from "react-router-dom";
import { ListsDetailPane } from "./components/lists-detail-pane/lists-detail-pane.js";
import { ListsListPane } from "./components/lists-list-pane/lists-list-pane.js";
import { ListsSharedPane } from "./components/lists-shared-pane/lists-shared-pane.js";
import { ListsTrashList } from "./components/lists-trash-list/lists-trash-list.js";

export const ListsPage = () => {
  const params = useParams();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const selection = toListsSelection(params);
  const view = toListsView(selection.view);

  if (phone) {
    return null;
  }

  const renderListPane = () => {
    if (view?.kind === "shared") {
      return (
        <ListsSharedPane
          key={selection.view}
          view={selection.view}
          sharerId={view.id}
          selectedListId={selection.listId}
        />
      );
    }
    if (view?.kind === "trash") {
      return <ListsTrashList />;
    }
    return <ListsListPane key={selection.view} selection={selection} />;
  };

  return (
    <>
      {renderListPane()}
      <ListsDetailPane listId={selection.listId} />
    </>
  );
};
