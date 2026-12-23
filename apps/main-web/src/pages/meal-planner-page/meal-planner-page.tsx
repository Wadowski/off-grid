// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, SegmentedControl, Text } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import {
  addMealPlanItem,
  moveMealPlanItem,
  removeMealPlanItem,
  searchFoodMeals,
} from "../../food/food-api.js";
import { MEAL_DISCOVERY_PATH } from "../../food/constants.js";
import { addPlanDays, toPlanDate, weekDates } from "../../food/meal-plan-week.js";
import { useMealPlans } from "../../food/use-meal-plans.js";
import { useOverduePrepLabels } from "../../food/use-overdue-prep-labels.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import type {
  FoodMealPlanItem,
  MealOption,
  MealPlanItemMove,
  PhoneMode,
  PlanFoodType,
} from "../../food/types.js";
import { plannerFoodTypes } from "./planner-food-types.js";
import type { PlannerDialog } from "./types.js";
import { AddMealDialog } from "./components/add-meal-dialog.js";
import { MovePlannedMealDialog } from "./components/move-planned-meal-dialog.js";
import { PlannedMealCard } from "./components/planned-meal-card.js";
import {
  plannerAddRowStyle,
  plannerAddLabelStyle,
  plannerCellStyle,
  plannerDayHeadingStyle,
  plannerDayHeadingTodayStyle,
  plannerDayStackStyle,
  plannerHeaderStyle,
  plannerMealMetaStyle,
  plannerMealTitleStyle,
  plannerNavStyle,
  plannerPageStyle,
  plannerRowLabelStyle,
  plannerSectionStyle,
  plannerSectionTitleStyle,
  plannerTitleBlockStyle,
  plannerTodayBadgeStyle,
  plannerWeekGridStyle,
  plannerWeekStripStyle,
} from "./styles.js";

const WIDE_QUERY = "(min-width: 900px)";

const PLAN_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const initialAnchor = (requested: string | null): string =>
  requested !== null && PLAN_DATE_PATTERN.test(requested) ? requested : toPlanDate(new Date());

const useMealOptions = (): readonly MealOption[] => {
  const [options, setOptions] = useState<readonly MealOption[]>([]);
  useEffect(() => {
    void searchFoodMeals({ limit: 100 }).then((list) =>
      setOptions(list.meals.map((meal) => ({ id: meal.id, title: meal.currentVersion.title }))),
    );
  }, []);
  return options;
};

const dayLabel = (date: string, style: "short" | "long") =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: style, timeZone: "UTC" });

const dayNumber = (date: string) => date.slice(8, 10).replace(/^0/, "");

const TodayBadge = () => (
  <span style={plannerTodayBadgeStyle}>
    <Text variant="body" textId="food.planner.todayBadge" />
  </span>
);

export const MealPlannerPage = () => {
  const isWide = useMediaQuery(WIDE_QUERY);
  const [searchParams] = useSearchParams();
  const [anchor, setAnchor] = useState(() => initialAnchor(searchParams.get("date")));
  const [phoneMode, setPhoneMode] = useState<PhoneMode>("day");
  const [dialog, setDialog] = useState<PlannerDialog>(null);
  const meals = useMealOptions();
  const days = weekDates(anchor);
  const planner = useMealPlans({ from: days[0] ?? anchor, to: days[6] ?? anchor });
  const overdueByItem = useOverduePrepLabels(planner.plans.flatMap((plan) => plan.items));
  const itemsOn = (date: string): readonly FoodMealPlanItem[] =>
    planner.plans.find((plan) => plan.date === date)?.items ?? [];
  const today = toPlanDate(new Date());
  const step = isWide ? 7 : 1;
  const stripDays = [-3, -2, -1, 0, 1, 2, 3].map((offset) => addPlanDays(anchor, offset));

  const remove = async (item: FoodMealPlanItem) => {
    await removeMealPlanItem(item.date, item.id);
    await planner.reload();
  };

  const move = async (item: FoodMealPlanItem, change: MealPlanItemMove) => {
    await moveMealPlanItem(item, change);
    setDialog(null);
    await planner.reload();
  };

  const addMeal = async (date: string, foodType: PlanFoodType, mealId: string) => {
    await addMealPlanItem(date, { mealId, foodType });
    setDialog(null);
    await planner.reload();
  };

  const renderDayAdd = (date: string) => (
    <Button
      variant="ghost"
      size="small"
      data-testid={`planner-add-${date}`}
      onClick={() => setDialog({ kind: "add", date })}
    >
      <span style={plannerAddLabelStyle}>
        <MaterialIcon name="add" size="1rem" color="currentColor" />
        <Text variant="link" textId="food.planner.add" />
      </span>
    </Button>
  );

  const renderSection = (date: string, foodType: PlanFoodType) => {
    const items = itemsOn(date).filter((item) => item.foodType === foodType);
    return (
      <section
        key={`${date}-${foodType}`}
        data-testid="meal-planner-day-column"
        data-date={date}
        style={plannerCellStyle}
      >
        <div style={plannerSectionTitleStyle}>
          <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
        </div>
        <div data-testid={`meal-planner-${foodType}-${date}`} style={plannerDayStackStyle}>
          <ul style={{ display: "grid", gap: 8, padding: 0, margin: 0 }}>
            {items.map((item) => (
              <PlannedMealCard
                key={item.id}
                item={item}
                overdue={overdueByItem[item.id] ?? []}
                narrow={!isWide}
                onMove={() => setDialog({ kind: "move", item })}
                onRemove={() => void remove(item)}
              />
            ))}
          </ul>
        </div>
      </section>
    );
  };

  return (
    <div style={plannerPageStyle}>
      <div style={plannerHeaderStyle}>
        <div style={plannerTitleBlockStyle}>
          <Text variant="heading" textId="food.planner.heading" />
          <span style={plannerMealMetaStyle}>
            {days[0] ?? anchor} – {days[6] ?? anchor}
          </span>
        </div>
        <div style={plannerNavStyle}>
          <Button
            as={Link}
            to={MEAL_DISCOVERY_PATH}
            variant="secondary"
            size="small"
            data-testid="planner-find-meals"
          >
            <span style={plannerAddLabelStyle}>
              <MaterialIcon name="search" size="1rem" color="currentColor" />
              <Text variant="action" textId="food.planner.findMeals" />
            </span>
          </Button>
          <Button
            variant="ghost"
            size="small"
            onClick={() => setAnchor(addPlanDays(anchor, -step))}
          >
            <Text variant="link" textId="food.planner.previous" />
          </Button>
          <Button variant="ghost" size="small" onClick={() => setAnchor(today)}>
            <Text variant="link" textId="food.planner.today" />
          </Button>
          <Button variant="ghost" size="small" onClick={() => setAnchor(addPlanDays(anchor, step))}>
            <Text variant="link" textId="food.planner.next" />
          </Button>
        </div>
      </div>
      <AsyncResourceView
        resource={toAsyncResource(planner.status, planner.plans)}
        skeleton={<Text variant="body" textId="food.planner.loading" />}
        errorTextId="food.planner.loadFailed"
        onRetry={planner.reload}
      >
        {() =>
          isWide ? (
            <div data-testid="meal-planner-week" style={plannerWeekGridStyle}>
              <div />
              {days.map((date) => (
                <div
                  key={date}
                  style={date === today ? plannerDayHeadingTodayStyle : plannerDayHeadingStyle}
                >
                  {date === today ? <TodayBadge /> : null}
                  <span style={plannerMealMetaStyle}>{dayLabel(date, "short")}</span>
                  <span style={plannerMealTitleStyle}>{dayNumber(date)}</span>
                  <div style={plannerAddRowStyle}>{renderDayAdd(date)}</div>
                </div>
              ))}
              {plannerFoodTypes.map((foodType) => (
                <div key={foodType} style={{ display: "contents" }}>
                  <div style={plannerRowLabelStyle}>
                    <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
                  </div>
                  {days.map((date) => renderSection(date, foodType))}
                </div>
              ))}
            </div>
          ) : (
            <div data-testid="meal-planner-day" style={plannerDayStackStyle}>
              <SegmentedControl<PhoneMode>
                labelTextId="food.planner.phoneMode"
                value={phoneMode}
                onChange={setPhoneMode}
                options={[
                  { value: "day", labelTextId: "food.planner.todaySchedule" },
                  { value: "week", labelTextId: "food.planner.fullWeek" },
                ]}
              />
              <div style={plannerWeekStripStyle}>
                {stripDays.map((date) => (
                  <Button
                    key={date}
                    variant={date === anchor ? "primary" : "ghost"}
                    size="small"
                    aria-pressed={date === anchor}
                    onClick={() => setAnchor(date)}
                  >
                    <span style={plannerMealMetaStyle}>{dayLabel(date, "short")}</span>
                    <span style={plannerMealTitleStyle}>{dayNumber(date)}</span>
                    {date === today ? <TodayBadge /> : null}
                  </Button>
                ))}
              </div>
              {(phoneMode === "week" ? days : [anchor]).map((date) => (
                <div key={date} style={plannerDayStackStyle}>
                  <div style={plannerAddRowStyle}>{renderDayAdd(date)}</div>
                  {phoneMode === "week" ? (
                    <span style={plannerSectionTitleStyle}>
                      {dayLabel(date, "long")} {dayNumber(date)}
                    </span>
                  ) : null}
                  {phoneMode === "day" && itemsOn(date).length === 0 ? (
                    <Text variant="body" textId="food.planner.noMeals" />
                  ) : null}
                  {plannerFoodTypes.map((foodType) => (
                    <div key={foodType} style={plannerSectionStyle}>
                      {renderSection(date, foodType)}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )
        }
      </AsyncResourceView>
      {dialog?.kind === "add" ? (
        <AddMealDialog
          meals={meals}
          onCancel={() => setDialog(null)}
          onAdd={(mealId, foodType) => void addMeal(dialog.date, foodType, mealId)}
        />
      ) : null}
      {dialog?.kind === "move" ? (
        <MovePlannedMealDialog
          item={dialog.item}
          onCancel={() => setDialog(null)}
          onSave={(change) => void move(dialog.item, change)}
        />
      ) : null}
    </div>
  );
};
