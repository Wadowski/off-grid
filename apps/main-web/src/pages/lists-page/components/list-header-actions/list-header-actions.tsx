// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { toListsSelection } from "../../../../lists/to-lists-selection.js";
import { useTrashList } from "../../../../lists/trash/use-trash-list.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { DeleteListDialog } from "../delete-list-dialog/delete-list-dialog.js";
import { ListActionsMenu } from "../list-actions-menu/list-actions-menu.js";
import { ListShareButton } from "../list-share-button/list-share-button.js";
import { ListShareDialog } from "../list-share-dialog/list-share-dialog.js";
import { listHeaderActionsStyle } from "./styles.js";
import type { ListHeaderActionsProps } from "./types.js";

export const ListHeaderActions = ({ listId, ownerFamilyId, ownerName }: ListHeaderActionsProps) => {
  const navigate = useNavigate();
  const { view } = toListsSelection(useParams());
  const narrow = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const { pending, trash } = useTrashList();
  const [confirming, setConfirming] = useState(false);
  const [sharing, setSharing] = useState(false);

  const confirmTrash = async () => {
    if (await trash(listId)) {
      setConfirming(false);
      navigate(toListsPath({ view }));
    }
  };

  return (
    <div style={listHeaderActionsStyle} data-testid="list-header-actions">
      <ListShareButton onClick={() => setSharing(true)} />
      <ListActionsMenu narrow={narrow} onTrash={() => setConfirming(true)} />
      {confirming ? (
        <DeleteListDialog
          narrow={narrow}
          pending={pending}
          onCancel={() => setConfirming(false)}
          onConfirm={() => void confirmTrash()}
        />
      ) : null}
      {sharing ? (
        <ListShareDialog
          listId={listId}
          familyId={ownerFamilyId ?? undefined}
          ownerLabel={ownerName}
          onClose={() => setSharing(false)}
        />
      ) : null}
    </div>
  );
};
