// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Menu } from "@offgrid/ui";
import type { MenuAction } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NewFolderDialog } from "../new-folder-dialog/new-folder-dialog.js";
import { RenameFolderDialog } from "../rename-folder-dialog/rename-folder-dialog.js";
import { DeleteFolderDialog } from "../delete-folder-dialog/delete-folder-dialog.js";
import type { FolderActionsMenuProps, FolderDialog } from "./types.js";

const noop = (): void => undefined;

export const FolderActionsMenu = ({ folder, owner }: FolderActionsMenuProps) => {
  const { t } = useTranslation();
  const [dialog, setDialog] = useState<FolderDialog | null>(null);
  const close = () => setDialog(null);
  const items: MenuAction[] = [
    {
      id: "new-subfolder",
      textId: "notes.folder.menu.newSubfolder",
      icon: "create_new_folder",
      tone: "default",
      testId: "folder-action-new-subfolder",
      onSelect: () => setDialog("newSubfolder"),
    },
    {
      id: "rename",
      textId: "notes.folder.menu.rename",
      icon: "edit",
      tone: "default",
      testId: "folder-action-rename",
      onSelect: () => setDialog("rename"),
    },
    {
      id: "trash",
      textId: "notes.folder.menu.trash",
      icon: "delete",
      tone: "danger",
      testId: "folder-action-trash",
      onSelect: () => setDialog("trash"),
    },
  ];

  return (
    <>
      <Menu
        label={t("notes.folder.menu.label")}
        items={items}
        triggerTestId={`folder-actions-${folder.id}`}
        menuTestId={`folder-actions-menu-${folder.id}`}
      />
      {dialog === "newSubfolder" ? (
        <NewFolderDialog
          owner={owner}
          parentId={folder.id}
          parentName={folder.name}
          onCreated={noop}
          onClose={close}
        />
      ) : null}
      {dialog === "rename" ? (
        <RenameFolderDialog folder={folder} owner={owner} onClose={close} />
      ) : null}
      {dialog === "trash" ? (
        <DeleteFolderDialog folder={folder} owner={owner} onClose={close} />
      ) : null}
    </>
  );
};
