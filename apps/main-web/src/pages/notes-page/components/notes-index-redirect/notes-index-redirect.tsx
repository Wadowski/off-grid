// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate } from "react-router-dom";
import { NOTES_DEFAULT_PATH } from "../../../../notes/constants.js";

export const NotesIndexRedirect = () => <Navigate to={NOTES_DEFAULT_PATH} replace />;
