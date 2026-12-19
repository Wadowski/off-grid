// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate } from "react-router-dom";
import { LISTS_DEFAULT_PATH } from "../../../../lists/constants.js";

export const ListsIndexRedirect = () => <Navigate to={LISTS_DEFAULT_PATH} replace />;
