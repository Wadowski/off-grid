// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, Text, TextField, VisuallyHidden, cssVar } from "@offgrid/ui";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { NOTES_SEARCH_MAX_LENGTH, PERSONAL_OWNER } from "../../../../notes/constants.js";
import { toSearchPath } from "../../../../notes/to-search-path.js";
import { foldersSearchStyle } from "./styles.js";

export const FoldersSearch = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [draft, setDraft] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = draft.trim();
    if (query.length === 0) {
      return;
    }
    navigate(toSearchPath(PERSONAL_OWNER, query.slice(0, NOTES_SEARCH_MAX_LENGTH)));
  };

  return (
    <form role="search" style={foldersSearchStyle} onSubmit={submit} data-testid="folders-search">
      <TextField
        type="search"
        name="q"
        maxLength={NOTES_SEARCH_MAX_LENGTH}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={t("notes.mobile.searchFolders")}
        leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
        label={
          <VisuallyHidden>
            <Text variant="label" textId="notes.mobile.searchFolders" />
          </VisuallyHidden>
        }
        data-testid="folders-search-input"
      />
    </form>
  );
};
