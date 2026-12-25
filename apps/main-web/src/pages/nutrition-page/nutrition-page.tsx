// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useFamilyMembers } from "../../files/use-family-members.js";
import { AsyncResourceView } from "../../async-resource/async-resource-view/async-resource-view.js";
import { combineAsyncStatuses } from "../../async-resource/combine-async-statuses.js";
import { toAsyncResource } from "../../async-resource/to-async-resource.js";
import { PLANNER_WIDE_MEDIA_QUERY } from "../../food/constants.js";
import { addPlanDays, toPlanDate, weekDates } from "../../food/meal-plan-week.js";
import { toNutritionView } from "../../food/to-nutrition-view.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useMemberNutrition } from "../../food/use-member-nutrition.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { useSession } from "../../session/use-session.js";
import { NoMealsCard } from "./components/no-meals-card/no-meals-card.js";
import { NutritionControls } from "./components/nutrition-controls/nutrition-controls.js";
import { NutritionHeader } from "./components/nutrition-header/nutrition-header.js";
import { NutritionReport } from "./components/nutrition-report/nutrition-report.js";
import { NutritionSkeleton } from "./components/nutrition-skeleton/nutrition-skeleton.js";
import { nutritionPageStyle } from "./styles.js";
import { toNutritionMembers } from "./to-nutrition-members.js";
import { useNutritionSelection } from "./use-nutrition-selection.js";

export const NutritionPage = () => {
  const session = useSession();
  const wide = useMediaQuery(PLANNER_WIDE_MEDIA_QUERY);
  const { selection, select } = useNutritionSelection();
  const { date, period, requestedMember } = selection;
  const signedIn = session.status === "signedIn" ? session : undefined;
  const family = useFamilyMembers(signedIn?.activeFamilyId ?? null);
  const members = signedIn === undefined ? [] : toNutritionMembers(signedIn.user, family.members);
  const viewerId = signedIn?.user.id;
  const requestsViewer = requestedMember === null || requestedMember === viewerId;
  const requestedIsMember = members.some((member) => member.userId === requestedMember);
  let memberId = requestedIsMember ? (requestedMember ?? viewerId) : viewerId;
  if (!requestsViewer && family.status !== "ready") {
    memberId = undefined;
  }
  const days = weekDates(date);
  const from = period === "week" ? (days[0] ?? date) : date;
  const to = period === "week" ? (days[6] ?? date) : date;
  const totals = useMemberNutrition(memberId, from, to);
  const reference = useFoodReferenceData();
  const status = combineAsyncStatuses(family.status, reference.status, totals.status);
  const data =
    totals.nutrition !== undefined && reference.reference !== undefined
      ? toNutritionView(totals.nutrition, reference.reference)
      : undefined;
  const retry = () => {
    void family.refresh();
    void reference.reload();
    void totals.reload();
  };

  return (
    <div style={nutritionPageStyle} data-testid="nutrition-page">
      <NutritionHeader
        wide={wide}
        date={date}
        onToday={() => select({ date: toPlanDate(new Date()) })}
      />
      <NutritionControls
        wide={wide}
        members={members}
        memberId={memberId}
        period={period}
        from={from}
        to={to}
        onSelectMember={(member) => select({ member })}
        onSelectPeriod={(next) => select({ period: next })}
        onStep={(step) => select({ date: addPlanDays(date, step) })}
      />
      <AsyncResourceView
        resource={toAsyncResource(status, data)}
        skeleton={<NutritionSkeleton wide={wide} />}
        errorTextId="food.nutrition.loadFailed"
        onRetry={retry}
        isEmpty={(view) => view?.mealCount === 0}
        empty={
          <NoMealsCard
            name={members.find((member) => member.userId === memberId)?.name}
            date={date}
          />
        }
      >
        {(view) =>
          view === undefined ? null : (
            <NutritionReport
              view={view}
              period={period}
              date={date}
              wide={wide}
              onOpenDay={(day) => select({ date: day, period: "day" }, { keepHistory: true })}
            />
          )
        }
      </AsyncResourceView>
    </div>
  );
};
