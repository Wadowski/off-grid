// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, Text, VisuallyHidden } from "@offgrid/ui";
import { useRef, useState } from "react";
import { SearchDialogHint } from "./components/search-dialog-hint/search-dialog-hint.js";
import { SearchDialogInput } from "./components/search-dialog-input/search-dialog-input.js";
import { SEARCH_DIALOG_TITLE_ID } from "./constants.js";
import { searchDialogBodyClassName, searchDialogClassName } from "./styles.js";
import type { SearchDialogProps } from "./types.js";

export const SearchDialog = ({ onClose }: SearchDialogProps) => {
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeDialog = () => dialogRef.current?.close();
  const isQueryEmpty = query.trim() === "";

  return (
    <Dialog
      labelledBy={SEARCH_DIALOG_TITLE_ID}
      onClose={onClose}
      dialogRef={dialogRef}
      placement="sheet"
      fullHeight
      dismissOnBackdropClick
      className={searchDialogClassName}
      testId="search-dialog"
    >
      <VisuallyHidden>
        <span id={SEARCH_DIALOG_TITLE_ID}>
          <Text variant="label" textId="shell.search.title" />
        </span>
      </VisuallyHidden>
      <SearchDialogInput query={query} onQueryChange={setQuery} onClose={closeDialog} />
      <div className={searchDialogBodyClassName}>{isQueryEmpty ? <SearchDialogHint /> : null}</div>
    </Dialog>
  );
};
