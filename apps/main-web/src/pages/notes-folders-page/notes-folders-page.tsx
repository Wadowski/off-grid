// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import {
  EMPTY_OWNER_COLLECTIONS,
  PERSONAL_OWNER,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_TRASH,
} from "../../notes/constants.js";
import { toTodoCount } from "../../notes/to-todo-count.js";
import { toNotesPath } from "../../notes/to-notes-path.js";
import { toTopLevelFolders } from "../../notes/to-top-level-folders.js";
import { useComposeNote } from "../../notes/use-compose-note.js";
import type { NotesOutletContext } from "../../notes/types.js";
import { CollectionCards } from "./components/collection-cards/collection-cards.js";
import { FolderRow } from "../../lists/folder-row/folder-row.js";
import { FolderSection } from "../../lists/folder-section/folder-section.js";
import { FoldersAccessoryBar } from "./components/folders-accessory-bar/folders-accessory-bar.js";
import { FoldersError } from "./components/folders-error/folders-error.js";
import { FoldersHeader } from "./components/folders-header/folders-header.js";
import { FoldersSearch } from "./components/folders-search/folders-search.js";
import { FoldersSkeleton } from "./components/folders-skeleton/folders-skeleton.js";
import { SharedSharersSection } from "./components/shared-sharers-section/shared-sharers-section.js";
import { FolderActionsMenu } from "../../layouts/notes-layout/components/folder-actions-menu/folder-actions-menu.js";
import { folderRowActionsStyle, folderRowFrameStyle, notesFoldersPageStyle } from "./styles.js";

export const NotesFoldersPage = () => {
  const { rail, families, shared, openNewFolder } = useOutletContext<NotesOutletContext>();
  const personal = rail.owners[PERSONAL_OWNER] ?? EMPTY_OWNER_COLLECTIONS;
  const composeInAll = useComposeNote(PERSONAL_OWNER, "all");
  const folderCount = Object.values(rail.owners).reduce(
    (total, owner) => total + owner.folders.length,
    0,
  );

  const personalFoldersEmpty = (
    <EmptyState
      testId="folders-empty-personal"
      titleTextId="notes.empty.folders.title"
      hintTextId="notes.empty.folders.body"
      hintVariant="body"
      iconName="create_new_folder"
      action={{
        textId: "notes.empty.folders.action",
        testId: "folders-empty-personal-action",
        onClick: openNewFolder,
      }}
      role="status"
    />
  );

  const familyFoldersEmpty = (familyId: string) => (
    <EmptyState
      testId={`folders-empty-${familyId}`}
      titleTextId="notes.empty.folders.title"
      hintTextId="notes.empty.folders.body"
      hintVariant="body"
      iconName="create_new_folder"
      role="status"
    />
  );

  const folderRows = (owner: string, folders: ReturnType<typeof toTopLevelFolders>) =>
    folders.map((folder) => (
      <div key={folder.id} style={folderRowFrameStyle}>
        <FolderRow
          to={toNotesPath({ owner, folder: folder.id })}
          icon="folder"
          label={<Text variant="action" value={folder.name} />}
          count={folder.noteCount}
          testId={`folder-row-${folder.id}`}
        />
        <div style={folderRowActionsStyle}>
          <FolderActionsMenu folder={folder} owner={owner} />
        </div>
      </div>
    ));

  const renderOwners = () => (
    <>
      <FolderSection
        heading={<Text variant="label" textId="notes.rail.personal" />}
        rows={folderRows(PERSONAL_OWNER, toTopLevelFolders(personal.folders))}
        empty={personalFoldersEmpty}
        testId="folders-section-personal"
      />
      {families.map((family) => {
        const collections = rail.owners[family.id] ?? EMPTY_OWNER_COLLECTIONS;
        return (
          <FolderSection
            key={family.id}
            heading={<Text variant="label" value={family.name} />}
            rows={folderRows(family.id, toTopLevelFolders(collections.folders))}
            empty={familyFoldersEmpty(family.id)}
            testId={`folders-section-${family.id}`}
          />
        );
      })}
      <SharedSharersSection shared={shared} />
      <FolderSection
        heading={<Text variant="label" textId="notes.mobile.more" />}
        rows={[
          <FolderRow
            key={SMART_VIEW_ARCHIVED}
            to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_ARCHIVED })}
            icon="archive"
            label={<Text variant="action" textId="notes.rail.archived" />}
            count={personal.counts.archived}
            testId="folders-row-archived"
          />,
          <FolderRow
            key={SMART_VIEW_TRASH}
            to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_TRASH })}
            icon="delete"
            label={<Text variant="action" textId="notes.rail.trash" />}
            count={personal.trashCount}
            testId="folders-row-trash"
          />,
        ]}
        testId="folders-section-more"
      />
    </>
  );

  const renderBody = () => {
    if (personal.status === "loading") {
      return <FoldersSkeleton />;
    }
    if (personal.status === "failed") {
      return <FoldersError onRetry={() => void rail.refreshOwner(PERSONAL_OWNER)} />;
    }
    return (
      <>
        <CollectionCards counts={personal.counts} todoCount={toTodoCount(rail.owners)} />
        {renderOwners()}
      </>
    );
  };

  return (
    <section style={notesFoldersPageStyle} data-testid="notes-folders-page">
      <FoldersHeader count={folderCount} />
      <FoldersSearch />
      {renderBody()}
      <FoldersAccessoryBar
        composing={composeInAll.status === "saving"}
        onNewFolder={openNewFolder}
        onCompose={() => void composeInAll.compose()}
      />
    </section>
  );
};
