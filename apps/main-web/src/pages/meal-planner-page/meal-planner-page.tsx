// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { PLANNER_LIBRARY_PROBE_LIMIT, PLANNER_WIDE_MEDIA_QUERY } from "../../food/constants.js";
import { addMealPlanItem, moveMealPlanItem, removeMealPlanItem } from "../../food/food-api.js";
import { addPlanDays, toPlanDate, weekDates } from "../../food/meal-plan-week.js";
import type { FoodMealPlanItem, MealPlanItemMove, PlanFoodType } from "../../food/types.js";
import { useMealPlans } from "../../food/use-meal-plans.js";
import { useOverduePrepLabels } from "../../food/use-overdue-prep-labels.js";
import { usePlannedMealNutrition } from "../../food/use-planned-meal-nutrition.js";
import { usePlannerMeals } from "../../food/use-planner-meals.js";
import { PlannerViewToggle } from "../../layouts/planner-view-toggle/planner-view-toggle.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { useToast } from "../../toasts/use-toast.js";
import { AddMealDialog } from "./components/add-meal-dialog/add-meal-dialog.js";
import { DayView } from "./components/day-view/day-view.js";
import { MovePlannedMealDialog } from "./components/move-planned-meal-dialog/move-planned-meal-dialog.js";
import { NoMealsState } from "./components/no-meals-state/no-meals-state.js";
import { PlannedMealActions } from "./components/planned-meal-actions/planned-meal-actions.js";
import { PlannerHeader } from "./components/planner-header/planner-header.js";
import { PlannerSkeleton } from "./components/planner-skeleton/planner-skeleton.js";
import { WeekGrid } from "./components/week-grid/week-grid.js";
import { initialPlannerDate } from "../../food/initial-planner-date.js";
import { plannerPageStyle } from "./styles.js";
import type { AddMealValues, PlannerDialog } from "./types.js";

export const MealPlannerPage = () => {
  const wide = useMediaQuery(PLANNER_WIDE_MEDIA_QUERY);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();
  const [anchor, setAnchor] = useState(() => initialPlannerDate(searchParams.get("date")));
  const [dialog, setDialog] = useState<PlannerDialog>(null);
  const days = weekDates(anchor);
  const from = days[0] ?? anchor;
  const to = days[6] ?? anchor;
  const planner = useMealPlans({ from, to });
  const library = usePlannerMeals("", PLANNER_LIBRARY_PROBE_LIMIT);
  const items = useMemo(() => planner.plans.flatMap((plan) => plan.items), [planner.plans]);
  const overdueByItem = useOverduePrepLabels(items);
  const energyByItem = usePlannedMealNutrition(items);
  const itemsOn = (date: string) => items.filter((item) => item.date === date);
  const today = toPlanDate(new Date());
  const status = library.status === "loading" ? "loading" : planner.status;
  const hasNoMeals =
    status === "ready" &&
    library.status === "ready" &&
    library.meals.length === 0 &&
    items.length === 0;
  const closeDialog = () => setDialog(null);

  const openAdd = (date: string, foodType: PlanFoodType) =>
    setDialog({ kind: "add", date, foodType });

  const remove = async (item: FoodMealPlanItem) => {
    try {
      await removeMealPlanItem(item.date, item.id);
      await planner.reload();
    } catch {
      showToast({ tone: "error", textId: "food.planner.removeFailed" });
    }
  };

  const addMeal = async ({ date, ...input }: AddMealValues) => {
    await addMealPlanItem(date, input);
    void planner.reload();
  };

  const move = async (item: FoodMealPlanItem, change: MealPlanItemMove) => {
    await moveMealPlanItem(item, change);
    void planner.reload();
  };

  const handlers = {
    onView: (item: FoodMealPlanItem) => navigate(`/meals/${item.mealId}`),
    onMove: (item: FoodMealPlanItem) => setDialog({ kind: "move", item }),
    onRemove: (item: FoodMealPlanItem) => void remove(item),
  };

  const views = { days, today, itemsOn, energyByItem, overdueByItem, onAdd: openAdd };

  return (
    <div style={plannerPageStyle}>
      {hasNoMeals ? (
        <>
          <Text variant="heading" textId="food.planner.heading" />
          <PlannerViewToggle view="plan" date={anchor} wide={wide} />
          <NoMealsState />
        </>
      ) : (
        <>
          <PlannerHeader
            wide={wide}
            from={from}
            to={to}
            date={anchor}
            onStep={(step) => setAnchor(addPlanDays(anchor, step))}
            onToday={() => setAnchor(today)}
            onAdd={() => openAdd(days.includes(today) ? today : from, "breakfast")}
          />
          <AsyncResourceView
            resource={toAsyncResource(status, planner.plans)}
            skeleton={<PlannerSkeleton wide={wide} />}
            errorTextId="food.planner.loadFailed"
            onRetry={planner.reload}
          >
            {() => (
              <>
                {wide ? (
                  <WeekGrid {...views} {...handlers} />
                ) : (
                  <DayView
                    {...views}
                    selected={anchor}
                    onSelect={setAnchor}
                    onOpenActions={(item) => setDialog({ kind: "actions", item })}
                  />
                )}
                {Object.values(energyByItem).some((energy) => energy?.partial) ? (
                  <Text variant="caption" textId="food.discovery.partialNote" />
                ) : null}
              </>
            )}
          </AsyncResourceView>
        </>
      )}
      {dialog?.kind === "add" ? (
        <AddMealDialog
          days={days}
          initialDate={dialog.date}
          initialFoodType={dialog.foodType}
          onClose={closeDialog}
          onAdd={addMeal}
        />
      ) : null}
      {dialog?.kind === "move" ? (
        <MovePlannedMealDialog
          item={dialog.item}
          days={days}
          onClose={closeDialog}
          onMove={(change) => move(dialog.item, change)}
        />
      ) : null}
      {dialog?.kind === "actions" ? (
        <PlannedMealActions item={dialog.item} onClose={closeDialog} {...handlers} />
      ) : null}
    </div>
  );
};
