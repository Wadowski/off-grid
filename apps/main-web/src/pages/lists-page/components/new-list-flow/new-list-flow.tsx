// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useNavigate, useOutletContext } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { NewListDialog } from "../../../../forms/new-list-dialog/new-list-dialog.js";
import { toCreatedListView } from "../../../../lists/create/to-created-list-view.js";
import { toNewListDefaults } from "../../../../lists/create/to-new-list-defaults.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import type { NewListFlowProps } from "./types.js";

export const NewListFlow = ({ view, onClose }: NewListFlowProps) => {
  const navigate = useNavigate();
  const { families } = useOutletContext<ListsOutletContext>();
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);

  return (
    <NewListDialog
      families={families}
      defaults={toNewListDefaults(view)}
      narrow={narrow}
      onCreated={(list) =>
        navigate(toListsPath({ view: toCreatedListView(view, list), listId: list.id }))
      }
      onClose={onClose}
    />
  );
};
