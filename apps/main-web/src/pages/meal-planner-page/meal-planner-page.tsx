// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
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
import type {
  FoodMealPlanItem,
  MealOption,
  MealPlanItemMove,
  PlanFoodType,
} from "../../food/types.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { plannerFoodTypes } from "./planner-food-types.js";

const WIDE_QUERY = "(min-width: 900px)";

const PLAN_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const initialAnchor = (requested: string | null): string =>
  requested !== null && PLAN_DATE_PATTERN.test(requested) ? requested : toPlanDate(new Date());

const useIsWide = (): boolean => {
  const [isWide, setIsWide] = useState(() => window.matchMedia(WIDE_QUERY).matches);
  useEffect(() => {
    const media = window.matchMedia(WIDE_QUERY);
    const onChange = () => setIsWide(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return isWide;
};

const useMealOptions = (): readonly MealOption[] => {
  const [options, setOptions] = useState<readonly MealOption[]>([]);
  useEffect(() => {
    void searchFoodMeals({ limit: 100 }).then((list) =>
      setOptions(
        list.meals.map((meal) => ({
          id: meal.id,
          title: meal.currentVersion.title,
        })),
      ),
    );
  }, []);
  return options;
};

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
  const [mealId, setMealId] = useState("");
  const selected = mealId === "" ? undefined : meals.find((meal) => meal.id === mealId);
  if (meals.length === 0) {
    return null;
  }
  return (
    <div style={{ display: "flex", gap: 4 }}>
      <select
        aria-label={`meal-${foodType}-${date}`}
        value={mealId}
        onChange={(event) => setMealId(event.target.value)}
      >
        <option value="">—</option>
        {meals.map((meal) => (
          <option key={meal.id} value={meal.id}>
            {meal.title}
          </option>
        ))}
      </select>
      <Button
        variant="secondary"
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

export const MealPlannerPage = () => {
  const { t } = useTranslation();
  const isWide = useIsWide();
  const meals = useMealOptions();
  const [searchParams] = useSearchParams();
  const [anchor, setAnchor] = useState(() => initialAnchor(searchParams.get("date")));
  const days = weekDates(anchor);
  const visibleDays = isWide ? days : [anchor];
  const planner = useMealPlans({ from: days[0] ?? anchor, to: days[6] ?? anchor });
  const allItems = planner.plans.flatMap((plan) => plan.items);
  const overdueByItem = useOverduePrepLabels(allItems);
  const [moveDates, setMoveDates] = useState<Readonly<Record<string, string>>>({});
  const itemsOn = (date: string): readonly FoodMealPlanItem[] =>
    planner.plans.find((plan) => plan.date === date)?.items ?? [];

  const remove = async (item: FoodMealPlanItem) => {
    await removeMealPlanItem(item.date, item.id);
    await planner.reload();
  };

  const move = async (item: FoodMealPlanItem, change: MealPlanItemMove) => {
    await moveMealPlanItem(item, change);
    await planner.reload();
  };

  return (
    <PageColumn>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <Button
          variant="secondary"
          onClick={() => setAnchor(addPlanDays(anchor, isWide ? -7 : -1))}
        >
          <Text variant="action" textId="food.planner.previous" />
        </Button>
        <Button variant="secondary" onClick={() => setAnchor(addPlanDays(anchor, isWide ? 7 : 1))}>
          <Text variant="action" textId="food.planner.next" />
        </Button>
      </div>
      <AsyncResourceView
        resource={toAsyncResource(planner.status, planner.plans)}
        skeleton={<Text variant="body" textId="food.planner.loading" />}
        errorTextId="food.planner.loadFailed"
        onRetry={planner.reload}
      >
        {() => (
          <div
            data-testid={isWide ? "meal-planner-week" : "meal-planner-day"}
            style={{
              display: "grid",
              gridTemplateColumns: isWide ? "repeat(7, minmax(0, 1fr))" : "1fr",
              gap: 12,
            }}
          >
            {visibleDays.map((date) => (
              <section key={date} data-testid="meal-planner-day-column" data-date={date}>
                <div style={{ fontWeight: 600 }}>{date}</div>
                {itemsOn(date).length === 0 ? (
                  <Text variant="body" textId="food.planner.noMeals" />
                ) : null}
                {plannerFoodTypes.map((foodType) => {
                  const items = itemsOn(date).filter((item) => item.foodType === foodType);
                  return (
                    <div key={foodType} data-testid={`meal-planner-${foodType}-${date}`}>
                      <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
                      <ul>
                        {items.map((item) => (
                          <li key={item.id}>
                            {item.title}{" "}
                            <select
                              aria-label={`move-${item.id}`}
                              value={item.foodType}
                              onChange={(event) =>
                                void move(item, { foodType: event.target.value as PlanFoodType })
                              }
                            >
                              {plannerFoodTypes.map((type) => (
                                <option key={type} value={type}>
                                  {t(`food.planner.foodTypes.${type}`)}
                                </option>
                              ))}
                            </select>{" "}
                            <Button variant="secondary" onClick={() => void remove(item)}>
                              <Text variant="action" textId="food.planner.remove" />
                            </Button>
                            <div style={{ display: "flex", gap: 4 }}>
                              <input
                                type="date"
                                aria-label={`move-date-${item.id}`}
                                value={moveDates[item.id] ?? item.date}
                                onChange={(event) =>
                                  setMoveDates((current) => ({
                                    ...current,
                                    [item.id]: event.target.value,
                                  }))
                                }
                              />
                              <Button
                                variant="secondary"
                                onClick={() => {
                                  const target = moveDates[item.id];
                                  if (target === undefined || target === item.date) return;
                                  void move(item, { date: target });
                                }}
                              >
                                <Text variant="action" textId="food.planner.moveToDay" />
                              </Button>
                            </div>
                            {(overdueByItem[item.id] ?? []).length > 0 ? (
                              <div role="status">
                                <Text variant="body" textId="food.planner.prepOverdue" />{" "}
                                {(overdueByItem[item.id] ?? []).join(", ")}
                              </div>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                      <AddMealControl
                        date={date}
                        foodType={foodType}
                        meals={meals}
                        onAdded={planner.reload}
                      />
                    </div>
                  );
                })}
              </section>
            ))}
          </div>
        )}
      </AsyncResourceView>
    </PageColumn>
  );
};
