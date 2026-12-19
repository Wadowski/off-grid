// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  MobileListAccessoryBar,
  MobileListFiltersButton,
  MobileListFiltersSheet,
  MobileListHeader,
  MobileListSearchField,
  MobileListSortMenu,
  MobileListStatus,
  MobileListTagPills,
  MobileListViewToggle,
  Text,
} from "@offgrid/ui";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useOutletContext, useSearchParams } from "react-router-dom";
import {
  DEFAULT_NOTE_SORT_OPTION,
  EMPTY_OWNER_COLLECTIONS,
  NOTE_SORT_OPTIONS,
  NOTE_VIEW_OPTIONS,
  NOTES_SEARCH_DEBOUNCE_MS,
  NOTES_ROUTE_ROOT,
  NOTES_SEARCH_MAX_LENGTH,
  SMART_VIEW_ARCHIVED,
  SMART_VIEW_PINNED,
  SMART_VIEW_TRASH,
} from "../../../../notes/constants.js";
import { useDebouncedValue } from "../../../../notes/use-debounced-value.js";
import { useComposeNote } from "../../../../notes/use-compose-note.js";
import { useFolderNotes } from "../../../../notes/use-folder-notes.js";
import { useNotesViewMode } from "../../../../notes/use-notes-view-mode.js";
import { splitPinnedNotes } from "../../../../notes/split-pinned-notes.js";
import { toFolderName } from "../../../../notes/to-folder-name.js";
import { toFolderTitleTextId } from "../../../../notes/to-folder-title-text-id.js";
import { toOwnerLabel } from "../../../../notes/to-owner-label.js";
import { toValidTags } from "../../../../notes/to-valid-tags.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import type { NoteSortOption, NotesOutletContext } from "../../../../notes/types.js";
import { FolderRow } from "../../../../lists/folder-row/folder-row.js";
import { FolderSection } from "../../../../lists/folder-section/folder-section.js";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";
import { renderMobileListLink } from "../../render-mobile-list-link.js";
import { PinnedSection } from "./components/pinned-section/pinned-section.js";
import { RecentNotesSection } from "./components/recent-notes-section/recent-notes-section.js";
import {
  mobileFolderListAccessoryLabels,
  mobileFolderListAccessoryTestIds,
  mobileFolderListFiltersSheetLabels,
  mobileFolderListFiltersSheetTestIds,
  mobileFolderListHeaderLabels,
  mobileFolderListHeaderTestIds,
  mobileFolderListSearchLabels,
  mobileFolderListSearchTestIds,
  mobileFolderListSortLabels,
  mobileFolderListSortTestIds,
  mobileFolderListStatusLabels,
  mobileFolderListStatusTestIds,
  mobileFolderListTagPillsTestIds,
} from "./constants.js";
import {
  mobileFolderListDividerStyle,
  mobileFolderListStyle,
  mobileFolderListTitleStyle,
  mobileFolderListToolbarStyle,
} from "./styles.js";
import type { MobileFolderListProps } from "./types.js";

const toSortOptionId = (option: NoteSortOption) => `${option.sort}-${option.direction}`;

const SORT_MENU_OPTIONS = NOTE_SORT_OPTIONS.map((option) => ({
  id: toSortOptionId(option),
  labelTextId: option.labelTextId,
}));

export const MobileFolderList = ({ selection }: MobileFolderListProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const [searchParams] = useSearchParams();
  const { owner, folder } = selection;
  const isTrash = folder === SMART_VIEW_TRASH;
  const isArchive = folder === SMART_VIEW_ARCHIVED;
  const isPinnedView = folder === SMART_VIEW_PINNED;
  const [searchText, setSearchText] = useState(() => searchParams.get("q") ?? "");
  const debouncedSearch = useDebouncedValue(searchText, NOTES_SEARCH_DEBOUNCE_MS);
  const [sortOption, setSortOption] = useState<NoteSortOption>(DEFAULT_NOTE_SORT_OPTION);
  const [openTodosOnly, setOpenTodosOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, changeViewMode] = useNotesViewMode();
  const tags = isTrash ? [] : toValidTags(selection.tags);
  const search = debouncedSearch.trim().slice(0, NOTES_SEARCH_MAX_LENGTH);
  const activeTodoFilter = !isTrash && openTodosOnly;
  const hasActiveFilter = search.length > 0 || tags.length > 0 || activeTodoFilter;
  const request = useMemo(
    () => ({
      owner,
      folder,
      query: {
        search: isTrash ? "" : search,
        sort: sortOption.sort,
        direction: sortOption.direction,
        tags,
        openTodosOnly: activeTodoFilter,
      },
    }),
    [owner, folder, isTrash, search, sortOption, tags, activeTodoFilter],
  );
  const notes = useFolderNotes(request);
  const { pinned, recent } = splitPinnedNotes(notes.items);
  const collections = rail.owners[owner] ?? EMPTY_OWNER_COLLECTIONS;
  const ownerName = toOwnerLabel(owner, families);
  const folderName = toFolderName(folder, collections.folders) ?? "";
  const titleTextId = toFolderTitleTextId(folder);
  const subfolders = collections.folders.filter((candidate) => candidate.parentId === folder);
  const compose = useComposeNote(owner, folder);
  const hasTagPills = !isTrash && rail.tags.tags.length > 0;

  const toggleTag = (tag: string) => {
    const next = tags.includes(tag) ? tags.filter((selected) => selected !== tag) : [...tags, tag];
    navigate(toNotesPath({ owner, folder, tags: next }));
  };

  const renderTitle = () => {
    if (titleTextId !== null) {
      return <Text variant="heading" textId={titleTextId} style={mobileFolderListTitleStyle} />;
    }
    return <Text variant="heading" value={folderName} style={mobileFolderListTitleStyle} />;
  };

  const renderSubtitle = () =>
    ownerName === null ? (
      <Text
        variant="caption"
        textId="notes.mobile.subtitlePersonal"
        values={{ count: notes.total }}
      />
    ) : (
      <Text
        variant="caption"
        textId="notes.mobile.subtitle"
        values={{ count: notes.total, owner: ownerName }}
      />
    );

  const renderState = () => {
    if (notes.status === "loading") {
      return (
        <MobileListStatus
          labels={mobileFolderListStatusLabels}
          testIds={mobileFolderListStatusTestIds}
          state={{ kind: "loading" }}
        />
      );
    }
    if (notes.status === "failed") {
      return (
        <MobileListStatus
          labels={mobileFolderListStatusLabels}
          testIds={mobileFolderListStatusTestIds}
          state={{ kind: "failed", onRetry: notes.retry }}
        />
      );
    }
    if (notes.items.length === 0) {
      return (
        <MobileListStatus
          labels={mobileFolderListStatusLabels}
          testIds={mobileFolderListStatusTestIds}
          state={{
            kind: "empty",
            emptyTextId: hasActiveFilter ? "notes.mobile.emptySearch" : "notes.list.empty",
          }}
        />
      );
    }
    return (
      <>
        {isArchive || isTrash || pinned.length === 0 ? null : (
          <PinnedSection owner={owner} folder={folder} notes={pinned} />
        )}
        {isPinnedView || recent.length === 0 ? null : (
          <RecentNotesSection
            owner={owner}
            folder={folder}
            notes={recent}
            viewMode={viewMode}
            hasMore={notes.hasMore}
            loadingMore={notes.loadingMore}
            onLoadMore={notes.loadMore}
          />
        )}
      </>
    );
  };

  return (
    <section style={mobileFolderListStyle} data-testid="mobile-folder-list">
      <MobileListHeader
        labels={mobileFolderListHeaderLabels}
        testIds={mobileFolderListHeaderTestIds}
        backTo={NOTES_ROUTE_ROOT}
        renderLink={renderMobileListLink}
        title={renderTitle()}
        subtitle={renderSubtitle()}
        actions={
          isTrash ? null : (
            <MobileListViewToggle
              labelTextId="notes.mobile.viewLabel"
              options={NOTE_VIEW_OPTIONS}
              value={viewMode}
              onChange={changeViewMode}
            />
          )
        }
      />
      {subfolders.length === 0 ? null : (
        <FolderSection
          heading={<Text variant="label" textId="notes.mobile.subfolders" />}
          rows={subfolders.map((child) => (
            <FolderRow
              key={child.id}
              to={toNotesPath({ owner, folder: child.id })}
              icon="folder"
              label={<Text variant="action" value={child.name} />}
              count={child.noteCount}
            />
          ))}
        />
      )}
      {isTrash ? null : (
        <MobileListSearchField
          labels={mobileFolderListSearchLabels}
          testIds={mobileFolderListSearchTestIds}
          value={searchText}
          maxLength={NOTES_SEARCH_MAX_LENGTH}
          placeholder={t("notes.mobile.searchIn", { folder: folderName })}
          onChange={setSearchText}
        />
      )}
      {isTrash ? null : (
        <div style={mobileFolderListToolbarStyle}>
          <MobileListSortMenu
            labels={mobileFolderListSortLabels}
            testIds={mobileFolderListSortTestIds}
            options={SORT_MENU_OPTIONS}
            selectedId={toSortOptionId(sortOption)}
            onSelect={(id) =>
              setSortOption(
                NOTE_SORT_OPTIONS.find((option) => toSortOptionId(option) === id) ?? sortOption,
              )
            }
          />
          <MobileListFiltersButton
            labelTextId="notes.mobile.filters"
            testId="list-filters"
            active={openTodosOnly}
            onClick={() => setFiltersOpen(true)}
          />
          {hasTagPills ? <span style={mobileFolderListDividerStyle} aria-hidden="true" /> : null}
          {hasTagPills ? (
            <MobileListTagPills
              testId={mobileFolderListTagPillsTestIds.testId}
              pillTestIdPrefix={mobileFolderListTagPillsTestIds.pillTestIdPrefix}
              tags={rail.tags.tags}
              selectedTags={tags}
              onToggle={toggleTag}
            />
          ) : null}
        </div>
      )}
      {renderState()}
      <MobileListAccessoryBar
        labels={mobileFolderListAccessoryLabels}
        testIds={mobileFolderListAccessoryTestIds}
        count={notes.total}
        composable={!isTrash}
        composing={compose.status === "saving"}
        bottomOffset={PHONE_TAB_BAR_HEIGHT}
        onCompose={() => void compose.compose()}
      />
      {filtersOpen ? (
        <MobileListFiltersSheet
          labels={mobileFolderListFiltersSheetLabels}
          testIds={mobileFolderListFiltersSheetTestIds}
          initialOpenTodosOnly={openTodosOnly}
          onApply={(next) => {
            setOpenTodosOnly(next);
            setFiltersOpen(false);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      ) : null}
    </section>
  );
};
