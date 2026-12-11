// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate, Outlet, useLocation, useOutletContext, useParams } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useNewFolderDialog } from "../../files/use-new-folder-dialog.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { NOTES_DEFAULT_PATH, PERSONAL_OWNER } from "../../notes/constants.js";
import { isKnownNotesOwner } from "../../notes/is-known-notes-owner.js";
import { useCollectionsRail } from "../../notes/use-collections-rail.js";
import { toNewFolderParent } from "../../notes/to-new-folder-parent.js";
import { toNotesSelection } from "../../notes/to-notes-selection.js";
import { toRailOwner } from "../../notes/to-rail-owner.js";
import { useSharedWithMe } from "../../notes/use-shared-with-me.js";
import type { NotesOutletContext } from "../../notes/types.js";
import type { ShellContext } from "../../types.js";
import { CollectionsRail } from "./components/collections-rail/collections-rail.js";
import { NewFolderDialog } from "./components/new-folder-dialog/new-folder-dialog.js";
import { notesLayoutRailStyle, notesLayoutStyle } from "./styles.js";

export const NotesLayout = () => {
  const params = useParams();
  const location = useLocation();
  const shell = useOutletContext<ShellContext | undefined>();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const newFolder = useNewFolderDialog();
  const families = shell?.families ?? [];
  const familyIds = families.map((family) => family.id);
  const selection = toNotesSelection(params, location.search);
  const knownOwner = isKnownNotesOwner(selection.owner, familyIds);
  const railOwner = knownOwner ? toRailOwner(selection.owner) : PERSONAL_OWNER;
  const rail = useCollectionsRail(familyIds, railOwner);
  const shared = useSharedWithMe();

  if (!knownOwner) {
    return <Navigate to={NOTES_DEFAULT_PATH} replace />;
  }

  const newFolderParent = toNewFolderParent(selection, rail.owners[railOwner]?.folders ?? []);

  const outletContext: NotesOutletContext = {
    rail,
    families,
    shared,
    openNewFolder: newFolder.open,
  };

  return (
    <div style={notesLayoutStyle(phone)} data-testid="notes-layout">
      {phone ? null : (
        <div style={notesLayoutRailStyle}>
          <CollectionsRail
            families={families}
            rail={rail}
            shared={shared}
            selection={selection}
            onNewFolder={newFolder.open}
          />
        </div>
      )}
      <Outlet context={outletContext} />
      {newFolder.isOpen ? (
        <NewFolderDialog
          owner={railOwner}
          parentId={newFolderParent?.id ?? null}
          parentName={newFolderParent?.name ?? null}
          onCreated={() => void rail.refreshOwner(railOwner)}
          onClose={newFolder.close}
        />
      ) : null}
    </div>
  );
};
