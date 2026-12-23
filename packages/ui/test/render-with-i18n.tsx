// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render } from "@testing-library/react";
import i18next from "i18next";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        skeleton: { loading: "Loading…" },
        food: {
          mealStepRow: {
            stepLabel: "Step {{number}}",
            earlyPrep: "Early prep",
            leadTime: "{{hours}} h ahead",
          },
          mealIngredientLine: {
            name: "Ingredient",
            quantity: "Quantity",
            unit: "Unit",
            remove: "Remove",
            removeLabel: "Remove ingredient",
          },
          mealVersions: {
            heading: "Version history",
            version: "Version {{number}}",
            current: "Current",
            empty: "No versions yet",
          },
        },
        role: { label: "Role" },
        toast: { dismiss: "Dismiss", regionLabel: "Notifications" },
        toastTest: {
          moved: '"{{name}}" was moved to the trash.',
          undo: "Undo",
          reason: "This file is too large to upload.",
          failed: "Could not undo.",
          uploaded: '"{{name}}" was uploaded.',
          second: "Second",
          third: "Third",
          fourth: "Fourth",
        },
        entityLinks: {
          group: {
            "calendar-event_one": "Event",
            "calendar-event_other": "Events",
            file_one: "File",
            file_other: "Files",
            note_one: "Note",
            note_other: "Notes",
            list_one: "List",
            list_other: "Lists",
          },
          type: {
            "calendar-event": "Event",
            file: "File",
            folder: "Folder",
            note: "Note",
            list: "List",
          },
          rowLabel: "{{title}}, {{type}}",
          remove: { menuLabel: "Link actions for {{title}}", action: "Remove link" },
        },
        files: {
          kind: {
            folder: "Folder",
            image: "Image",
            document: "Document",
            spreadsheet: "Spreadsheet",
            pdf: "PDF",
            archive: "Archive",
            audio: "Audio",
            video: "Video",
            generic: "File",
          },
          itemCount_one: "{{count}} item",
          itemCount_other: "{{count}} items",
          date: { today: "Today {{time}}", yesterday: "Yesterday" },
          list: { label: "Folder contents" },
          trash: { tableLabel: "Trashed items" },
          entryActions: { columnHeader: "Actions", open: "Open", delete: "Delete" },
          table: {
            name: "Name",
            modified: "Modified",
            deleted: "Deleted",
            size: "Size",
            type: "Type",
          },
        },
        test: {
          allItems: "All items",
          pinned: "Pinned",
          archived: "Archived",
          folderEmptyTitle: "No folders yet",
          folderEmptyHint: "Folders you create appear here.",
          tags: "Tags",
          tagsEmpty: "No tags yet",
          showMore: "Show {{count}} more",
          showFewer: "Show fewer",
          sectionHeading: "Section",
          newItem: "New item",
          filterLabel: "Filter items",
          filterPlaceholder: "Filter",
          sort: "Sort",
          itemCount: "{{count}} items",
          resultCount: "{{count}} results",
          loadFailed: "Could not load",
          retry: "Try again",
          loadingMore: "Loading more",
          loadMore: "Load more",
          loadMoreFailed: "Could not load more",
          emptyTitle: "Nothing here",
          emptyHint: "Items appear here.",
          noMatchTitle: "No match",
          clearFilter: "Clear filter",
          fallbackLabel: "Personal",
          untitled: "Untitled",
          progress: "{{done}} of {{total}} done",
          shared: "Shared",
          sortOptionUpdated: "Last updated",
          sortOptionTitle: "Title",
        },
      },
    },
  },
});

const withI18n = (element: ReactElement) => (
  <I18nextProvider i18n={i18n}>{element}</I18nextProvider>
);

export const renderWithI18n = (element: ReactElement) => {
  const result = render(withI18n(element));
  return { ...result, rerender: (next: ReactElement) => result.rerender(withI18n(next)) };
};
