// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { removeMealPlanItem } from "../../food/food-api.js";
import { addPlanDays, toPlanDate, weekDates } from "../../food/meal-plan-week.js";
import { useMealPlans } from "../../food/use-meal-plans.js";
import type { FoodMealPlanItem } from "../../food/types.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { plannerFoodTypes } from "./planner-food-types.js";

const WIDE_QUERY = "(min-width: 900px)";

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

export const MealPlannerPage = () => {
  const isWide = useIsWide();
  const [anchor, setAnchor] = useState(() => toPlanDate(new Date()));
  const days = weekDates(anchor);
  const visibleDays = isWide ? days : [anchor];
  const planner = useMealPlans({ from: days[0] ?? anchor, to: days[6] ?? anchor });
  const itemsOn = (date: string): readonly FoodMealPlanItem[] =>
    planner.plans.find((plan) => plan.date === date)?.items ?? [];

  const remove = async (item: FoodMealPlanItem) => {
    await removeMealPlanItem(item.date, item.id);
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
                {plannerFoodTypes.map((foodType) => {
                  const items = itemsOn(date).filter((item) => item.foodType === foodType);
                  return (
                    <div key={foodType} data-testid={`meal-planner-${foodType}-${date}`}>
                      <Text variant="body" textId={`food.planner.foodTypes.${foodType}`} />
                      {items.length === 0 ? null : (
                        <ul>
                          {items.map((item) => (
                            <li key={item.id}>
                              {item.title}{" "}
                              <Button variant="secondary" onClick={() => void remove(item)}>
                                <Text variant="action" textId="food.planner.remove" />
                              </Button>
                            </li>
                          ))}
                        </ul>
                      )}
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
