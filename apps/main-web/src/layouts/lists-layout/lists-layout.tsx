// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate, Outlet, useOutletContext, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { LISTS_DEFAULT_PATH } from "../../lists/constants.js";
import { isKnownListsView } from "../../lists/is-known-lists-view.js";
import { toListsSelection } from "../../lists/to-lists-selection.js";
import type { ListsOutletContext } from "../../lists/types.js";
import { useListsChanged } from "../../lists/use-lists-changed.js";
import { useListsRail } from "../../lists/use-lists-rail.js";
import { useListSharedWithMe } from "../../list-shares/use-list-shared-with-me.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import type { ShellContext } from "../../types.js";
import { ListsRail } from "./components/lists-rail/lists-rail.js";
import { listsLayoutRailStyle, listsLayoutStyle } from "./styles.js";

export const ListsLayout = () => {
  const params = useParams();
  const shell = useOutletContext<ShellContext | undefined>();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const families = shell?.families ?? [];
  const selection = toListsSelection(params);
  const rail = useListsRail();
  const shared = useListSharedWithMe();
  useListsChanged(() => {
    void rail.refresh();
    void shared.refresh();
  });

  if (
    !isKnownListsView(
      selection.view,
      families.map((family) => family.id),
    )
  ) {
    return <Navigate to={LISTS_DEFAULT_PATH} replace />;
  }

  const outletContext: ListsOutletContext = { rail, families, shared };

  if (phone) {
    return (
      <div style={listsLayoutStyle(phone)} data-testid="lists-page">
        <Outlet context={outletContext} />
      </div>
    );
  }

  return (
    <div style={listsLayoutStyle(phone)} data-testid="lists-page">
      <div style={listsLayoutRailStyle}>
        <ListsRail families={families} rail={rail} shared={shared} selection={selection} />
      </div>
      <Outlet context={outletContext} />
    </div>
  );
};
