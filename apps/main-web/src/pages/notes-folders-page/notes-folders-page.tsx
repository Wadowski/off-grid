// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  EmptyState,
  FolderRow,
  FolderSection,
  FoldersError,
  FoldersHeader,
  FoldersSkeleton,
  Text,
  foldersHeaderCountStyle,
  foldersHeaderTitleStyle,
} from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import {
  EMPTY_OWNER_COLLECTIONS,
  PERSONAL_OWNER,
  SMART_VIEW_ALL,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_PINNED,
  SMART_VIEW_TRASH,
  TODO_OWNER,
} from "../../notes/constants.js";
import { toTodoCount } from "../../notes/to-todo-count.js";
import { toNotesPath } from "../../notes/to-notes-path.js";
import { toTopLevelFolders } from "../../notes/to-top-level-folders.js";
import { useComposeNote } from "../../notes/use-compose-note.js";
import type { NotesOutletContext } from "../../notes/types.js";
import { renderMobileListLink } from "../notes-page/render-mobile-list-link.js";
import { FoldersAccessoryBar } from "./components/folders-accessory-bar/folders-accessory-bar.js";
import { FoldersSearch } from "./components/folders-search/folders-search.js";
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
          renderLink={renderMobileListLink}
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
            key={SMART_VIEW_TRASH}
            to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_TRASH })}
            icon="delete"
            label={<Text variant="action" textId="notes.rail.trash" />}
            count={personal.trashCount}
            testId="folders-row-trash"
            renderLink={renderMobileListLink}
          />,
        ]}
        testId="folders-section-more"
      />
    </>
  );

  const collectionRows = [
    <FolderRow
      key="all"
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_ALL })}
      icon="description"
      label={<Text variant="action" textId="notes.rail.allNotes" />}
      count={personal.counts.all}
      testId="collection-card-all"
      renderLink={renderMobileListLink}
    />,
    <FolderRow
      key="pinned"
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_PINNED })}
      icon="push_pin"
      label={<Text variant="action" textId="notes.rail.pinned" />}
      count={personal.counts.pinned}
      testId="collection-card-pinned"
      renderLink={renderMobileListLink}
    />,
    <FolderRow
      key="todo"
      to={toNotesPath({ owner: TODO_OWNER, folder: SMART_VIEW_ALL })}
      icon="checklist"
      label={<Text variant="action" textId="notes.rail.todo" />}
      count={toTodoCount(rail.owners)}
      testId="collection-card-todo"
      renderLink={renderMobileListLink}
    />,
    <FolderRow
      key="archived"
      to={toNotesPath({ owner: PERSONAL_OWNER, folder: SMART_VIEW_ARCHIVED })}
      icon="archive"
      label={<Text variant="action" textId="notes.rail.archived" />}
      count={personal.counts.archived}
      testId="folders-row-archived"
      renderLink={renderMobileListLink}
    />,
  ];

  const renderBody = () => {
    if (personal.status === "loading") {
      return <FoldersSkeleton testId="folders-skeleton" />;
    }
    if (personal.status === "failed") {
      return (
        <FoldersError
          message={<Text variant="error" textId="notes.mobile.loadFailed" />}
          retryLabel={<Text variant="action" textId="notes.rail.retry" />}
          onRetry={() => void rail.refreshOwner(PERSONAL_OWNER)}
          testId="folders-error"
          retryTestId="folders-retry"
        />
      );
    }
    return (
      <>
        <FolderSection
          heading={<Text variant="label" textId="notes.mobile.collections" />}
          rows={collectionRows}
          testId="folders-section-collections"
        />
        {renderOwners()}
      </>
    );
  };

  return (
    <section style={notesFoldersPageStyle} data-testid="notes-folders-page">
      <FoldersHeader
        title={
          <Text
            variant="heading"
            textId="notes.mobile.foldersTitle"
            style={foldersHeaderTitleStyle}
          />
        }
        caption={
          <Text
            variant="caption"
            textId="notes.mobile.collectionsCount"
            values={{ count: folderCount }}
            style={foldersHeaderCountStyle}
          />
        }
      />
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
