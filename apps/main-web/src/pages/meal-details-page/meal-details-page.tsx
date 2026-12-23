// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { MealScreenHeader } from "../../layouts/meal-screen-header/meal-screen-header.js";
import { PhoneActionBar } from "../../layouts/phone-action-bar/phone-action-bar.js";
import { loadMealDetailsPage } from "../../meals/load-meal-details-page.js";
import type { MealDetailsPageData } from "../../meals/types.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { AddToPlanDialog } from "./components/add-to-plan-dialog/add-to-plan-dialog.js";
import { MealDetailsActions } from "./components/meal-details-actions/meal-details-actions.js";
import { MealDetailsBody } from "./components/meal-details-body/meal-details-body.js";
import { MealDetailsSkeleton } from "./components/meal-details-skeleton/meal-details-skeleton.js";
import { MealDetailsSubtitle } from "./components/meal-details-subtitle/meal-details-subtitle.js";
import { mealDetailsPageStyle } from "./styles.js";

export const MealDetailsPage = () => {
  const { mealId = "" } = useParams();
  const navigate = useNavigate();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const { language } = useTranslation().i18n;
  const [page, setPage] = useState<MealDetailsPageData | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [planning, setPlanning] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    loadMealDetailsPage(mealId, language)
      .then(setPage)
      .catch(() => setFailed(true));
  }, [mealId, language]);

  useEffect(() => {
    load();
  }, [load]);

  if (failed) {
    return <AsyncResourceFailed errorTextId="food.mealDetails.loadFailed" onRetry={load} />;
  }
  if (page === undefined) {
    return <MealDetailsSkeleton />;
  }
  const actions = (
    <MealDetailsActions
      onEdit={() => navigate(`/meals/${mealId}/edit`)}
      onAddToPlan={() => setPlanning(true)}
    />
  );

  return (
    <div style={mealDetailsPageStyle}>
      <MealScreenHeader
        backTo="/meals/planner"
        backLabel={<Text variant="label" textId="food.mealDetails.back" />}
        title={<Text variant="heading" element="span" value={page.details.title} />}
        subtitle={<MealDetailsSubtitle details={page.details} />}
        actions={phone ? undefined : actions}
      />
      <MealDetailsBody page={page} />
      {phone ? <PhoneActionBar>{actions}</PhoneActionBar> : null}
      {planning ? (
        <AddToPlanDialog
          mealId={mealId}
          onCancel={() => setPlanning(false)}
          onAdded={(date) => navigate(`/meals/planner?date=${date}`)}
        />
      ) : null}
    </div>
  );
};
