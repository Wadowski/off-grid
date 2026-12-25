// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneNewButton, MobileListAccessoryBar } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";
import type { ListDetail } from "../../../../lists/items/types.js";
import { toCreatedListView } from "../../../../lists/to-created-list-view.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { toNewListDefaults } from "../../../../lists/to-new-list-defaults.js";
import { CreateListDialog } from "../create-list-dialog/create-list-dialog.js";
import { LIST_ACCESSORY_LABELS, LIST_ACCESSORY_TEST_IDS } from "./constants.js";
import type { ListCreateControlProps } from "./types.js";

export const ListCreateControl = ({ view, phone, count, families }: ListCreateControlProps) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const openCreated = (list: ListDetail) => {
    setOpen(false);
    navigate(toListsPath({ view: toCreatedListView(view, list), listId: list.id }));
  };

  return (
    <>
      {phone ? (
        <MobileListAccessoryBar
          labels={LIST_ACCESSORY_LABELS}
          testIds={LIST_ACCESSORY_TEST_IDS}
          count={count}
          composable
          composing={false}
          bottomOffset={PHONE_TAB_BAR_HEIGHT}
          composeTextId="lists.create.action"
          onCompose={() => setOpen(true)}
        />
      ) : (
        <ListPaneNewButton
          composing={false}
          onClick={() => setOpen(true)}
          labelTextId="lists.create.action"
          testId="lists-new-list"
        />
      )}
      {open ? (
        <CreateListDialog
          defaults={toNewListDefaults(view)}
          families={families}
          onCreated={openCreated}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
};
