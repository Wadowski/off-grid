// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, SegmentedControl, Text } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import {
  addMealPlanItem,
  moveMealPlanItem,
  removeMealPlanItem,
  searchFoodMeals,
} from "../../food/food-api.js";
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
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { plannerFoodTypes } from "./planner-food-types.js";
import {
  plannerAddRowStyle,
  plannerCellStyle,
  plannerDateInputStyle,
  plannerDayHeadingStyle,
  plannerDayHeadingTodayStyle,
  plannerDayStackStyle,
  plannerHeaderStyle,
  plannerMealActionsStyle,
  plannerMealCardStyle,
  plannerMealMetaStyle,
  plannerMealTitleStyle,
  plannerNavStyle,
  plannerPageStyle,
  plannerTitleBlockStyle,
  plannerRowLabelStyle,
  plannerSectionStyle,
  plannerSectionTitleStyle,
  plannerSelectStyle,
  plannerWarningStyle,
  plannerWeekGridStyle,
  plannerWeekStripStyle,
  plannerDayChipStyle,
  plannerDayChipSelectedStyle,
  plannerTodayBadgeStyle,
  plannerStatusChipStyle,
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
  new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, {
    weekday: style,
    timeZone: "UTC",
  });

const dayNumber = (date: string) => date.slice(8, 10).replace(/^0/, "");

const AddMealControl = ({
  date,
  foodType,
  meals,
  onAdded,
}: {
  date: string;
  foodType: PlanFoodType;
  meals: readonly MealOption[];
  onAdded: () => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [mealId, setMealId] = useState("");
  const selected = mealId === "" ? undefined : meals.find((meal) => meal.id === mealId);
  if (meals.length === 0) {
    return null;
  }
  return (
    <div style={plannerAddRowStyle}>
      <select
        aria-label={`meal-${foodType}-${date}`}
        value={mealId}
        onChange={(event) => setMealId(event.target.value)}
        style={plannerSelectStyle}
      >
        <option value="">{t("food.planner.pickMeal")}</option>
        {meals.map((meal) => (
          <option key={meal.id} value={meal.id}>
            {meal.title}
          </option>
        ))}
      </select>
      <Button
        variant="secondary"
        size="small"
        disabled={selected === undefined}
        onClick={() => {
          if (selected === undefined) return;
          void addMealPlanItem(date, { mealId: selected.id, foodType }).then(onAdded);
        }}
      >
        <Text variant="action" textId="food.planner.add" />
      </Button>
    </div>
  );
};

const TodayBadge = () => (
  <span style={plannerTodayBadgeStyle}>
    <Text variant="body" textId="food.planner.todayBadge" />
  </span>
);

const PlannedMeal = ({
  item,
  overdue,
  onMove,
  onRemove,
}: {
  item: FoodMealPlanItem;
  overdue: readonly string[];
  onMove: (change: MealPlanItemMove) => Promise<void>;
  onRemove: () => Promise<void>;
}) => {
  const { t } = useTranslation();
  const [targetDate, setTargetDate] = useState(item.date);
  return (
    <li style={plannerMealCardStyle}>
      <span style={plannerMealTitleStyle}>{item.title}</span>
      <span style={plannerMealMetaStyle}>
        <MaterialIcon name="schedule" size="14px" color="currentColor" /> {item.startTime} ·{" "}
        {item.durationMinutes} min
      </span>
      <span style={plannerStatusChipStyle}>
        <Text variant="body" textId={`food.planner.status.${item.status}`} />
      </span>
      {overdue.length > 0 ? (
        <div role="status" style={plannerWarningStyle}>
          <Text variant="body" textId="food.planner.prepOverdue" />
          {overdue.join(", ")}
        </div>
      ) : null}
      <div style={plannerMealActionsStyle}>
        <select
          aria-label={t("food.planner.moveToFoodType")}
          value={item.foodType}
          onChange={(event) => void onMove({ foodType: event.target.value as PlanFoodType })}
          style={plannerSelectStyle}
        >
          {plannerFoodTypes.map((type) => (
            <option key={type} value={type}>
              {t(`food.planner.foodTypes.${type}`)}
            </option>
          ))}
        </select>
        <input
          type="date"
          aria-label={t("food.planner.moveToDay")}
          value={targetDate}
          onChange={(event) => setTargetDate(event.target.value)}
          style={plannerDateInputStyle}
        />
        <Button
          variant="secondary"
          size="small"
          onClick={() => {
            if (targetDate !== item.date) void onMove({ date: targetDate });
          }}
        >
          <Text variant="action" textId="food.planner.moveToDay" />
        </Button>
        <Button variant="secondary" size="small" onClick={() => void onRemove()}>
          <Text variant="action" textId="food.planner.remove" />
        </Button>
      </div>
    </li>
  );
};

export const MealPlannerPage = () => {
  const isWide = useMediaQuery(WIDE_QUERY);
  const [searchParams] = useSearchParams();
  const [anchor, setAnchor] = useState(() => initialAnchor(searchParams.get("date")));
  const [phoneMode, setPhoneMode] = useState<PhoneMode>("day");
  const meals = useMealOptions();
  const days = weekDates(anchor);
  const planner = useMealPlans({ from: days[0] ?? anchor, to: days[6] ?? anchor });
  const overdueByItem = useOverduePrepLabels(planner.plans.flatMap((plan) => plan.items));
  const itemsOn = (date: string): readonly FoodMealPlanItem[] =>
    planner.plans.find((plan) => plan.date === date)?.items ?? [];
  const today = toPlanDate(new Date());

  const remove = async (item: FoodMealPlanItem) => {
    await removeMealPlanItem(item.date, item.id);
    await planner.reload();
  };

  const move = async (item: FoodMealPlanItem, change: MealPlanItemMove) => {
    await moveMealPlanItem(item, change);
    await planner.reload();
  };

  const step = isWide ? 7 : 1;

  return (
    <PageColumn>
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
              variant="secondary"
              size="small"
              onClick={() => setAnchor(addPlanDays(anchor, -step))}
            >
              <Text variant="action" textId="food.planner.previous" />
            </Button>
            <Button
              variant="secondary"
              size="small"
              onClick={() => setAnchor(toPlanDate(new Date()))}
            >
              <Text variant="action" textId="food.planner.today" />
            </Button>
            <Button
              variant="secondary"
              size="small"
              onClick={() => setAnchor(addPlanDays(anchor, step))}
            >
              <Text variant="action" textId="food.planner.next" />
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
                  </div>
                ))}
                {plannerFoodTypes.map((foodType) => (
                  <div key={foodType} style={{ display: "contents" }}>
                    <div style={plannerRowLabelStyle}>
                      <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
                    </div>
                    {days.map((date) => (
                      <section
                        key={date}
                        data-testid="meal-planner-day-column"
                        data-date={date}
                        style={plannerCellStyle}
                      >
                        <div
                          data-testid={`meal-planner-${foodType}-${date}`}
                          style={plannerDayStackStyle}
                        >
                          <ul style={{ display: "grid", gap: 8, padding: 0, margin: 0 }}>
                            {itemsOn(date)
                              .filter((item) => item.foodType === foodType)
                              .map((item) => (
                                <PlannedMeal
                                  key={item.id}
                                  item={item}
                                  overdue={overdueByItem[item.id] ?? []}
                                  onMove={(change) => move(item, change)}
                                  onRemove={() => remove(item)}
                                />
                              ))}
                          </ul>
                          <AddMealControl
                            date={date}
                            foodType={foodType}
                            meals={meals}
                            onAdded={planner.reload}
                          />
                        </div>
                      </section>
                    ))}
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
                  {days.map((date) => (
                    <button
                      key={date}
                      type="button"
                      aria-pressed={date === anchor}
                      onClick={() => setAnchor(date)}
                      style={date === anchor ? plannerDayChipSelectedStyle : plannerDayChipStyle}
                    >
                      <span style={plannerMealMetaStyle}>{dayLabel(date, "short")}</span>
                      <span style={plannerMealTitleStyle}>{dayNumber(date)}</span>
                      {date === today ? <TodayBadge /> : null}
                    </button>
                  ))}
                </div>
                {(phoneMode === "week" ? days : [anchor]).map((date) => (
                  <div key={date} style={plannerDayStackStyle}>
                    {phoneMode === "week" ? (
                      <span style={plannerSectionTitleStyle}>
                        {dayLabel(date, "long")} {dayNumber(date)}
                      </span>
                    ) : null}
                    {itemsOn(date).length === 0 ? (
                      <Text variant="body" textId="food.planner.noMeals" />
                    ) : null}
                    {plannerFoodTypes.map((foodType) => (
                      <section
                        key={foodType}
                        data-testid="meal-planner-day-column"
                        data-date={date}
                        style={plannerSectionStyle}
                      >
                        <span style={plannerSectionTitleStyle}>
                          <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
                        </span>
                        <div
                          data-testid={`meal-planner-${foodType}-${date}`}
                          style={plannerDayStackStyle}
                        >
                          <ul style={{ display: "grid", gap: 8, padding: 0, margin: 0 }}>
                            {itemsOn(date)
                              .filter((item) => item.foodType === foodType)
                              .map((item) => (
                                <PlannedMeal
                                  key={item.id}
                                  item={item}
                                  overdue={overdueByItem[item.id] ?? []}
                                  onMove={(change) => move(item, change)}
                                  onRemove={() => remove(item)}
                                />
                              ))}
                          </ul>
                          <AddMealControl
                            date={date}
                            foodType={foodType}
                            meals={meals}
                            onAdded={planner.reload}
                          />
                        </div>
                      </section>
                    ))}
                  </div>
                ))}
              </div>
            )
          }
        </AsyncResourceView>
      </div>
    </PageColumn>
  );
};
