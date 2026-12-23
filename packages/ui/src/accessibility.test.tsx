// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import type { CSSProperties, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithI18n } from "../test/render-with-i18n.js";
import {
  Button,
  Card,
  Checkbox,
  EmptyState,
  EntityLinkList,
  FileCard,
  FilterChip,
  FileRow,
  FilePickerButton,
  FileTable,
  FileTableRow,
  Menu,
  FileTypeIcon,
  FloatingPanel,
  MultiSelect,
  OptionList,
  ProgressBar,
  Radio,
  SegmentedControl,
  Select,
  Skeleton,
  SkeletonGroup,
  SuggestionPicker,
  TextField,
  Tag,
  Tree,
} from "./index.js";
import {
  ListCard,
  ListPaneEmpty,
  ListPaneHeader,
  ListPaneNewButton,
  MobileListHeader,
  MobileListRow,
  MobileListSearchField,
  MobileListSortMenu,
  MobileListStatus,
  SharedItemRow,
  TagCloud,
  TrashListBody,
} from "./index.js";
import { VisuallyHidden } from "./visually-hidden/visually-hidden.js";

const AXE_RUN_TIMEOUT_MS = 30_000;

describe("accessibility", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("data-theme");
  });

  it(
    "has no axe violations for the shared components",
    async () => {
      const { container } = render(
        <main>
          <Card>
            <TextField label="Family name" error="Name is required." />
            <Button>Create family</Button>
            <EmptyState
              testId="accessibility-empty"
              titleTextId="emptyState.title"
              hintTextId="emptyState.hint"
            />
            <Button variant="secondary">Cancel</Button>
            <VisuallyHidden>Opens in a new tab</VisuallyHidden>
            <span id="accessibility-people-label">People who can see this note</span>
            <OptionList
              id="accessibility-people"
              labelledBy="accessibility-people-label"
              items={[{ key: "ben", label: "Ben" }]}
              highlightedIndex={0}
              onSelect={() => undefined}
            />
            <SuggestionPicker
              labels={{
                heading: "skeleton.loading",
                loading: "skeleton.loading",
                resultCount: "skeleton.loading",
                useCount: "skeleton.loading",
                footerNote: "skeleton.loading",
                hints: [{ keyTextIds: ["role.label"], textId: "skeleton.loading" }],
              }}
              testIds={{ picker: "suggestions", list: "suggestions-list" }}
              view={{
                kind: "list",
                items: [{ key: "Oat milk", label: "Oat milk", match: null, useCount: 1 }],
              }}
              listboxId="accessibility-suggestions"
              labelId="accessibility-suggestions-label"
              activeIndex={0}
              placement="desktop"
              onPick={() => undefined}
            />
          </Card>
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for an expanded folder tree with a disabled folder",
    async () => {
      const { container } = render(
        <main>
          <Tree
            label="Folders"
            nodes={[
              {
                id: "personal",
                label: "Personal",
                icon: "hard_drive",
                hasChildren: true,
                disabled: false,
                children: [
                  {
                    id: "photos",
                    label: "Photos",
                    icon: "folder",
                    hasChildren: false,
                    disabled: true,
                  },
                  {
                    id: "documents",
                    label: "Documents",
                    icon: "folder",
                    hasChildren: true,
                    disabled: false,
                    caption: "Current location",
                  },
                ],
              },
            ]}
            expandedIds={new Set(["personal"])}
            selectedId="documents"
            onSelect={() => undefined}
            onToggle={() => undefined}
          />
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for the upload progress and the floating panel",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <FloatingPanel placement="corner" labelledBy="upload-panel-title">
            <h2 id="upload-panel-title">Uploads</h2>
            <ProgressBar label="Holiday.txt" percent={42} />
            <FilePickerButton ariaLabel="Upload" onFilesPicked={() => undefined}>
              Upload
            </FilePickerButton>
          </FloatingPanel>
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for an open actions menu",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <Menu
            label="Actions for Policy.pdf"
            triggerTestId="file-actions-trigger"
            menuTestId="file-actions-menu"
            items={[
              {
                id: "open",
                textId: "files.entryActions.open",
                icon: "open_in_new",
                tone: "default",
                testId: "file-action-open",
                onSelect: () => undefined,
              },
              {
                id: "delete",
                textId: "files.entryActions.delete",
                icon: "delete",
                tone: "danger",
                testId: "file-action-delete",
                onSelect: () => undefined,
              },
            ]}
          />
        </main>,
      );
      fireEvent.click(screen.getByRole("button", { name: "Actions for Policy.pdf" }));

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for the desktop file table",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <FileTable isBusy={false}>
            <FileTableRow
              name="Holiday photos"
              kind="folder"
              itemCount={184}
              onActivate={() => undefined}
            />
            <FileTableRow
              name="Policy.pdf"
              kind="pdf"
              sizeBytes={2_800_000}
              modifiedAt={new Date()}
              selected
              onActivate={() => undefined}
            />
          </FileTable>
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for file rows, cards and icons with and without actions",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <FileTypeIcon kind="video" labelled />
          <FileRow name="Policy.pdf" kind="pdf" sizeBytes={2_800_000} modifiedAt={new Date()} />
          <FileRow
            name="Holiday photos"
            kind="folder"
            itemCount={184}
            onActivate={() => undefined}
            trailing={<Button variant="secondary">More</Button>}
          />
          <FileCard name="Budget.xlsx" kind="spreadsheet" sizeBytes={120_000} selected />
          <FileCard
            name="Photo.jpg"
            kind="image"
            sizeBytes={900_000}
            onActivate={() => undefined}
            trailing={<Checkbox label="Select Photo.jpg" />}
          />
          <FileCard name="Notes" kind="folder" itemCount={1} onActivate={() => undefined} />
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );
  it(
    "has no axe violations for the control components in their working states",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <Checkbox label="Weekly digest" checked onChange={() => undefined} />
          <Radio label="Email" name="method" value="email" checked onChange={() => undefined} />
          <Select
            labelTextId="role.label"
            options={[
              { value: "admin", label: "Admin" },
              { value: "member", label: "Member" },
            ]}
            value="admin"
            onChange={() => undefined}
          />
          <MultiSelect
            testId="filter"
            groupLabel="Filter"
            triggerLabel="Filter: All"
            summary="All"
            options={[{ value: "work", label: "Work" }]}
            selected={new Set(["work"])}
            onChange={() => undefined}
          />
          <SegmentedControl
            label="View"
            options={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
            ]}
            value="day"
            onChange={() => undefined}
          />
          <Tag>Admin</Tag>
          <FilterChip label="Family" selected onToggle={() => undefined} />
          <Button state="loading">Save</Button>
          <Button state="saved">Save</Button>
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it.each(["light", "dark"] as const)(
    "has no axe violations for a skeleton group of every variant in the %s theme",
    async (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      const { container } = renderWithI18n(
        <main>
          <SkeletonGroup>
            <Skeleton variant="line" />
            <Skeleton variant="block" />
            <Skeleton variant="circle" />
            <Skeleton variant="avatar" />
          </SkeletonGroup>
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );
  it.each(["light", "dark"] as const)(
    "has no axe violations for an entity link list in both variants in the %s theme",
    async (theme) => {
      document.documentElement.setAttribute("data-theme", theme);
      const items = [
        { id: "1", entityType: "calendar-event" as const, title: "Dentist", onActivate: vi.fn() },
        { id: "2", entityType: "file" as const, title: "Invoice.pdf" },
        { id: "3", entityType: "file" as const, isFolder: true, title: "Receipts" },
      ];
      const { container } = renderWithI18n(
        <main>
          <EntityLinkList items={items} variant="full" mode="view" />
          <EntityLinkList items={items} variant="compact" mode="view" />
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it(
    "has no axe violations for the list pane and rail parts",
    async () => {
      const { container } = renderWithI18n(
        <main>
          <ListPaneNewButton
            composing={false}
            onClick={() => undefined}
            labelTextId="test.newItem"
            testId="accessibility-new-item"
          />
          <ListPaneHeader
            labels={{
              filter: "test.filterLabel",
              sort: "test.sort",
              itemCount: "test.itemCount",
              resultCount: "test.resultCount",
            }}
            testIds={{
              filter: "accessibility-filter",
              sort: "accessibility-sort",
              count: "accessibility-count",
            }}
            filterPlaceholder="Filter"
            filterValue=""
            onFilterChange={() => undefined}
            sort="updated"
            sortOptions={[{ value: "updated", labelTextId: "test.sortOptionUpdated" }]}
            onSortChange={() => undefined}
            sortDisabled={false}
            count={2}
            countKind="items"
          />
          <ListPaneEmpty
            testId="accessibility-list-empty"
            titleTextId="test.noMatchTitle"
            action={{
              textId: "test.clearFilter",
              testId: "accessibility-clear",
              onClick: () => undefined,
            }}
          />
          <ul>
            <ListCard
              labels={{
                fallbackLabel: "test.fallbackLabel",
                untitled: "test.untitled",
                progress: "test.progress",
                shared: "test.shared",
              }}
              testIds={{
                card: "accessibility-card",
                label: "accessibility-card-label",
                time: "accessibility-card-time",
                title: "accessibility-card-title",
                excerpt: "accessibility-card-excerpt",
                progress: "accessibility-card-progress",
                tags: "accessibility-card-tags",
                shared: "accessibility-card-shared",
              }}
              to="/items/1"
              selected
              label="Kitchen"
              timeLabel="Today"
              title="Lasagne"
              untitled={false}
              excerpt="Layer the pasta"
              pinned={false}
              progress={{ done: 1, total: 4, label: "1 of 4 done" }}
              tags={["dinner"]}
              shared={false}
              actions={null}
              renderLink={(to, linkProps) => (
                <a
                  href={to}
                  style={linkProps.style}
                  aria-current={linkProps["aria-current"]}
                  data-testid={linkProps["data-testid"]}
                >
                  {linkProps.children}
                </a>
              )}
            />
          </ul>
          <TagCloud
            labels={{
              heading: "test.tags",
              empty: "test.tagsEmpty",
              showFewer: "test.showFewer",
              showMore: "test.showMore",
            }}
            testIds={{
              section: "accessibility-tags",
              tag: "accessibility-tag",
              toggle: "accessibility-tags-toggle",
            }}
            status="ready"
            entries={[{ tag: "dinner", count: 2, to: "/tags/dinner", active: true }]}
            limit={5}
            onRetry={() => undefined}
            renderLink={(to, linkProps) => (
              <a
                href={to}
                style={linkProps.style}
                aria-current={linkProps["aria-current"]}
                data-testid={linkProps["data-testid"]}
              >
                {linkProps.children}
              </a>
            )}
          />
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );

  it("lists activatable entity link rows in DOM order", () => {
    const onActivate = vi.fn();
    const { container } = renderWithI18n(
      <EntityLinkList
        items={[
          { id: "1", entityType: "file", title: "Invoice.pdf", onActivate },
          { id: "2", entityType: "calendar-event", title: "Dentist", onActivate },
          { id: "3", entityType: "file", title: "Receipts", onActivate },
        ]}
        variant="full"
        mode="view"
      />,
    );

    const focusable = Array.from(container.querySelectorAll('[role="button"][tabindex="0"]'));
    expect(focusable.map((element) => element.getAttribute("aria-label"))).toEqual([
      "Dentist, Event",
      "Invoice.pdf, File",
      "Receipts, File",
    ]);
  });
  it(
    "has no axe violations for the mobile list, trash and shared item parts",
    async () => {
      const link = (
        to: string,
        props: { style: CSSProperties; "data-testid": string; children: ReactNode },
      ) => (
        <a href={to} style={props.style} data-testid={props["data-testid"]}>
          {props.children}
        </a>
      );
      const { container } = renderWithI18n(
        <main>
          <MobileListHeader
            labels={{ back: "test.retry" }}
            testIds={{ header: "accessibility-header", back: "accessibility-back" }}
            backTo="/notes"
            renderLink={link}
            title={<span>Folder</span>}
            subtitle={<span>2 notes</span>}
          />
          <MobileListSearchField
            labels={{ searchLabel: "test.filterLabel", clear: "test.clearFilter" }}
            testIds={{ input: "accessibility-search", clear: "accessibility-search-clear" }}
            value="soup"
            maxLength={80}
            placeholder="Search"
            onChange={() => undefined}
          />
          <MobileListSortMenu
            labels={{ sortLabel: "test.sort" }}
            testIds={{
              trigger: "accessibility-sort-trigger",
              menu: "accessibility-sort-menu",
              optionPrefix: "accessibility-sort",
            }}
            options={[{ id: "updated-desc", labelTextId: "test.sortOptionUpdated" }]}
            selectedId="updated-desc"
            onSelect={() => undefined}
          />
          <MobileListStatus
            labels={{
              loadFailed: "test.loadFailed",
              retry: "test.retry",
              empty: "test.emptyTitle",
            }}
            testIds={{
              skeleton: "a-skeleton",
              error: "a-error",
              retry: "a-retry",
              empty: "a-empty",
            }}
            state={{ kind: "empty", emptyTextId: "test.emptyTitle" }}
          />
          <div>
            <MobileListRow
              labels={{ untitled: "test.untitled" }}
              testIds={{ row: "accessibility-row", date: "accessibility-row-date" }}
              to="/notes/1"
              title="Lasagne"
              dateLabel="Today"
              excerpt="Layer the sauce"
              tags={["dinner"]}
              shared
              actions={null}
              renderLink={link}
            />
          </div>
          <TrashListBody
            labels={{
              untitled: "test.untitled",
              deletedOn: "test.progress",
              restore: "test.retry",
              deleteForGood: "test.loadMore",
            }}
            testIds={{
              row: "accessibility-trash-row",
              restore: "accessibility-restore",
              purge: "accessibility-purge",
            }}
            items={[{ id: "t1", title: "Soup", deletedLabel: "Monday" }]}
            busy={false}
            onRestore={() => undefined}
            onPurge={() => undefined}
          />
          <SharedItemRow
            labels={{ untitled: "test.untitled" }}
            testId="accessibility-shared"
            to="/shared/1"
            renderLink={link}
            title="Soup"
            excerpt="Warm"
            dateLabel="Today"
            access={<span>Can edit</span>}
          />
        </main>,
      );

      const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

      expect(results.violations).toEqual([]);
    },
    AXE_RUN_TIMEOUT_MS,
  );
});
