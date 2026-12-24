// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { toListsSelection } from "../../lists/to-lists-selection.js";
import { toListsView } from "../../lists/to-lists-view.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { ListsDetailPane } from "./components/lists-detail-pane/lists-detail-pane.js";
import { ListsListPane } from "./components/lists-list-pane/lists-list-pane.js";
import { ListsMobileDetail } from "./components/lists-mobile-detail/lists-mobile-detail.js";
import { ListsMobileList } from "./components/lists-mobile-list/lists-mobile-list.js";
import { ListsMobileShared } from "./components/lists-mobile-shared/lists-mobile-shared.js";
import { ListsMobileTrash } from "./components/lists-mobile-trash/lists-mobile-trash.js";
import { ListsSharedPane } from "./components/lists-shared-pane/lists-shared-pane.js";
import { ListsTrashList } from "./components/lists-trash-list/lists-trash-list.js";
import { ListsViewTitle } from "./components/lists-view-title/lists-view-title.js";

export const ListsPage = () => {
  const params = useParams();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const selection = toListsSelection(params);
  const view = toListsView(selection.view);

  const renderPhoneScreen = () => {
    if (selection.listId !== null) {
      return (
        <ListsMobileDetail key={selection.listId} listId={selection.listId} view={selection.view} />
      );
    }
    if (view?.kind === "shared") {
      return <ListsMobileShared view={selection.view} sharerId={view.id} />;
    }
    if (view?.kind === "trash") {
      return <ListsMobileTrash />;
    }
    return <ListsMobileList selection={selection} />;
  };

  if (phone) {
    return renderPhoneScreen();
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
    return (
      <ListsListPane
        key={selection.view}
        selection={selection}
        title={<ListsViewTitle view={selection.view} />}
      />
    );
  };

  return (
    <>
      {renderListPane()}
      <ListsDetailPane listId={selection.listId} />
    </>
  );
};
