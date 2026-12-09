// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { NOTES_DEFAULT_PATH } from "../../../../notes/constants.js";
import { NotesFoldersPage } from "../../../notes-folders-page/notes-folders-page.js";

export const NotesIndexRedirect = () => {
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  return phone ? <NotesFoldersPage /> : <Navigate to={NOTES_DEFAULT_PATH} replace />;
};
