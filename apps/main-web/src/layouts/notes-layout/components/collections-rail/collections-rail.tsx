// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import {
  EMPTY_OWNER_COLLECTIONS,
  PERSONAL_OWNER,
  SHARED_OWNER,
  SMART_VIEW_ALL,
  SMART_VIEW_TRASH,
  TODO_OWNER,
} from "../../../../notes/constants.js";
import { toNotesPath } from "../../../../notes/to-notes-path.js";
import { toRailOwner } from "../../../../notes/to-rail-owner.js";
import { toTodoCount } from "../../../../notes/to-todo-count.js";
import { NewFolderButton } from "./components/new-folder-button/new-folder-button.js";
import { OwnerSection } from "./components/owner-section/owner-section.js";
import { RailError } from "./components/rail-error/rail-error.js";
import { RailHeader } from "./components/rail-header/rail-header.js";
import { RailLink } from "./components/rail-link/rail-link.js";
import { RailSkeleton } from "./components/rail-skeleton/rail-skeleton.js";
import { SharedWithMeSection } from "./components/shared-with-me-section/shared-with-me-section.js";
import { TagCloud } from "./components/tag-cloud/tag-cloud.js";
import { collectionsRailSectionsStyle, collectionsRailStyle } from "./styles.js";
import type { CollectionsRailProps } from "./types.js";

export const CollectionsRail = ({
  families,
  rail,
  shared,
  selection,
  onNewFolder,
}: CollectionsRailProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const personal = rail.owners[PERSONAL_OWNER] ?? EMPTY_OWNER_COLLECTIONS;
  const selectedTrashCount = personal.trashCount;

  const renderSections = () => (
    <div style={collectionsRailSectionsStyle}>
      <RailLink
        to={toNotesPath({ owner: TODO_OWNER, folder: SMART_VIEW_ALL })}
        icon="checklist"
        selected={selection.owner === TODO_OWNER}
        count={toTodoCount(rail.owners)}
        testId="rail-todo"
      >
        <Text variant="body" element="span" textId="notes.rail.todo" />
      </RailLink>
      <OwnerSection
        owner={PERSONAL_OWNER}
        heading={<Text variant="label" element="span" textId="notes.rail.personal" />}
        icon="person"
        collections={personal}
        selection={selection}
        treeLabel={t("notes.rail.personal")}
        showSmartViews
        onSelectFolder={(folderId) =>
          navigate(toNotesPath({ owner: PERSONAL_OWNER, folder: folderId }))
        }
        onRetry={() => void rail.refreshOwner(PERSONAL_OWNER)}
        testId="rail-personal"
      />
      {families.map((family) => {
        const collections = rail.owners[family.id] ?? EMPTY_OWNER_COLLECTIONS;
        return (
          <OwnerSection
            key={family.id}
            owner={family.id}
            heading={<Text variant="label" element="span" value={family.name} />}
            icon="family_restroom"
            count={collections.counts.all}
            collections={collections}
            selection={selection}
            treeLabel={family.name}
            showSmartViews={false}
            onSelectFolder={(folderId) =>
              navigate(toNotesPath({ owner: family.id, folder: folderId }))
            }
            onRetry={() => void rail.refreshOwner(family.id)}
            testId={`rail-family-${family.id}`}
          />
        );
      })}
      <SharedWithMeSection shared={shared} selection={selection} />
      {selection.owner === SHARED_OWNER || selection.owner === TODO_OWNER ? null : (
        <TagCloud
          owner={selection.owner}
          folder={selection.folder}
          tags={rail.tags.tags}
          status={rail.tags.status}
          activeTags={selection.tags}
          onRetry={() => void rail.refreshTags(selection.owner)}
        />
      )}
      <RailLink
        to={toNotesPath({ owner: toRailOwner(selection.owner), folder: SMART_VIEW_TRASH })}
        icon="delete"
        selected={selection.folder === SMART_VIEW_TRASH}
        count={selectedTrashCount}
        testId="rail-trash"
      >
        <Text variant="body" element="span" textId="notes.rail.trash" />
      </RailLink>
    </div>
  );

  return (
    <aside style={collectionsRailStyle} data-testid="collections-rail">
      <RailHeader onNewFolder={onNewFolder} />
      <nav aria-label={t("notes.rail.navLabel")}>
        {personal.status === "loading" ? <RailSkeleton /> : null}
        {personal.status === "failed" ? (
          <RailError
            onRetry={() => void rail.refreshOwner(PERSONAL_OWNER)}
            testId="rail-personal-error"
          />
        ) : null}
        {personal.status === "ready" ? renderSections() : null}
      </nav>
      <NewFolderButton onClick={onNewFolder} />
    </aside>
  );
};
