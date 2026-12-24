// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MobileListAccessoryBar } from "@offgrid/ui";
import { useState } from "react";
import { PHONE_TAB_BAR_HEIGHT } from "../../../../constants.js";
import { NewListFlow } from "../new-list-flow/new-list-flow.js";
import { NEW_LIST_BAR_LABELS, NEW_LIST_BAR_TEST_IDS } from "./constants.js";
import type { NewListBarProps } from "./types.js";

export const NewListBar = ({ view, count }: NewListBarProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <MobileListAccessoryBar
        labels={NEW_LIST_BAR_LABELS}
        testIds={NEW_LIST_BAR_TEST_IDS}
        count={count}
        composable
        composing={false}
        composeTextId="lists.create.newList"
        bottomOffset={PHONE_TAB_BAR_HEIGHT}
        onCompose={() => setOpen(true)}
      />
      {open ? <NewListFlow view={view} onClose={() => setOpen(false)} /> : null}
    </>
  );
};
