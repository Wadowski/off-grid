// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPaneNewButton } from "@offgrid/ui";
import { useState } from "react";
import { NewListFlow } from "../new-list-flow/new-list-flow.js";
import type { NewListButtonProps } from "./types.js";

export const NewListButton = ({ view }: NewListButtonProps) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <ListPaneNewButton
        composing={false}
        onClick={() => setOpen(true)}
        labelTextId="lists.create.newList"
        testId="lists-new-list"
        fullWidth={false}
      />
      {open ? <NewListFlow view={view} onClose={() => setOpen(false)} /> : null}
    </>
  );
};
