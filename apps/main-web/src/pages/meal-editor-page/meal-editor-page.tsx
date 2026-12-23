// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Card, Skeleton, Text } from "@offgrid/ui";
import { useNavigate, useParams } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { MealScreenHeader } from "../../layouts/meal-screen-header/meal-screen-header.js";
import { PhoneActionBar } from "../../layouts/phone-action-bar/phone-action-bar.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { useSession } from "../../session/use-session.js";
import { MealEditorBackLabel } from "./components/meal-editor-back-label/meal-editor-back-label.js";
import { MealEditorPrimaryAction } from "./components/meal-editor-primary-action/meal-editor-primary-action.js";
import { MealFieldsCard } from "./components/meal-fields-card/meal-fields-card.js";
import { MealIngredientsEditor } from "./components/meal-ingredients-editor/meal-ingredients-editor.js";
import { MealStepsEditor } from "./components/meal-steps-editor/meal-steps-editor.js";
import { mealEditorColumnStyle, mealEditorGridStyle, mealEditorPageStyle } from "./styles.js";
import { useMealEditor } from "./use-meal-editor.js";

export const MealEditorPage = () => {
  const navigate = useNavigate();
  const { mealId } = useParams();
  const session = useSession();
  const editor = useMealEditor(mealId, session.status === "signedIn" ? session.user.id : undefined);
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const backTo = mealId === undefined ? "/meals/planner" : `/meals/${mealId}`;
  const primaryAction = <MealEditorPrimaryAction editor={editor} />;

  return (
    <div style={mealEditorPageStyle}>
      <MealScreenHeader
        backTo={backTo}
        backLabel={
          <MealEditorBackLabel phone={phone} mealId={mealId} savedTitle={editor.savedTitle} />
        }
        title={
          <Text
            variant="heading"
            element="span"
            textId={
              mealId === undefined ? "food.mealEditor.newHeading" : "food.mealEditor.editHeading"
            }
          />
        }
        actions={
          phone ? undefined : (
            <>
              <Button
                variant="secondary"
                onClick={() => navigate(backTo)}
                data-testid="meal-editor-cancel"
              >
                <Text variant="label" textId="food.mealEditor.cancel" />
              </Button>
              {primaryAction}
            </>
          )
        }
      />
      {editor.saveFailed ? (
        <Text variant="error" role="alert" textId="food.mealEditor.saveFailed" />
      ) : null}
      {editor.status === "failed" ? (
        <AsyncResourceFailed errorTextId="food.mealEditor.loadFailed" onRetry={editor.reload} />
      ) : null}
      {editor.status === "loading" ? (
        <Card variant="outlined">
          <Text variant="body" textId="food.mealEditor.loading" />
          <Skeleton variant="block" height="8rem" />
        </Card>
      ) : null}
      {editor.status === "ready" ? (
        <div style={mealEditorGridStyle}>
          <div style={mealEditorColumnStyle}>
            <MealFieldsCard
              draft={editor.draft}
              disabled={!editor.owned}
              onChange={editor.change}
            />
            <MealIngredientsEditor
              draft={editor.draft}
              owned={editor.owned}
              onChange={editor.change}
              onAdd={editor.addIngredient}
            />
          </div>
          <MealStepsEditor
            steps={editor.draft.steps}
            owned={editor.owned}
            onChange={editor.change}
          />
        </div>
      ) : null}
      {phone ? <PhoneActionBar>{primaryAction}</PhoneActionBar> : null}
    </div>
  );
};
