// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate } from "react-router-dom";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { LISTS_DEFAULT_PATH } from "../../../../lists/constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { ListsCollectionsPage } from "../../../lists-collections-page/lists-collections-page.js";

export const ListsIndexRedirect = () => {
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  if (phone) {
    return <ListsCollectionsPage />;
  }
  return <Navigate to={LISTS_DEFAULT_PATH} replace />;
};
