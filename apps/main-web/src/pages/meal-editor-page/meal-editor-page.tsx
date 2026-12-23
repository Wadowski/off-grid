// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MealIngredientLine, Text, TextField } from "@offgrid/ui";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { webFoodClient } from "../../api/web-api-client.js";
import { getFoodIngredient } from "../../food/food-api.js";
import type { FoodIngredient } from "../../food/types.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { useSession } from "../../session/use-session.js";
import { toCreateMealRequest } from "../../meals/to-create-meal-request.js";
import type { MealEditorStep, MealEditorValues } from "../../meals/to-create-meal-request.js";
import { toEditorValues } from "../../meals/to-editor-values.js";
import type { MealIngredientLineValues } from "../../meals/to-meal-ingredient-input.js";
import { MealCoverField } from "./components/meal-cover-field/meal-cover-field.js";
import { mealEditorPageStyle } from "./styles.js";

type IngredientLine = MealIngredientLineValues & {
  readonly displayUnitCode: "g" | "ml" | "piece";
  readonly optional: false;
};

type EditorState = {
  readonly baseVersion: number | undefined;
  readonly owned: boolean;
  readonly loaded: boolean;
};

const DEFAULT_QUANTITY = 100;

const toIngredientLine = (ingredient: FoodIngredient): IngredientLine => ({
  ingredientId: ingredient.id,
  displayQuantity: DEFAULT_QUANTITY,
  displayUnitCode: ingredient.unit === "piece" ? "piece" : ingredient.unit === "ml" ? "ml" : "g",
  optional: false,
});

export const MealEditorPage = () => {
  const navigate = useNavigate();
  const { mealId } = useParams();
  const session = useSession();
  const currentUserId = session.status === "signedIn" ? session.user.id : undefined;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [servings, setServings] = useState("2");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [lines, setLines] = useState<readonly IngredientLine[]>([]);
  const [names, setNames] = useState<ReadonlyMap<string, string>>(new Map());
  const [steps, setSteps] = useState<readonly MealEditorStep[]>([{ instruction: "" }]);
  const [coverFileId, setCoverFileId] = useState<string | undefined>(undefined);
  const [editor, setEditor] = useState<EditorState>({
    baseVersion: undefined,
    owned: true,
    loaded: mealId === undefined,
  });
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const search = useIngredientSearch({ query: ingredientQuery, categoryCode: "" });

  useEffect(() => {
    if (mealId === undefined) {
      return;
    }
    void loadMealForEditing(mealId, currentUserId).then((loaded) => {
      setTitle(loaded.values.title);
      setDescription(loaded.values.description);
      setServings(String(loaded.values.servings));
      setLines(loaded.values.ingredients as readonly IngredientLine[]);
      setSteps(loaded.values.steps);
      setNames(loaded.names);
      setCoverFileId(loaded.values.coverFileId);
      setEditor({ baseVersion: loaded.baseVersion, owned: loaded.owned, loaded: true });
    });
  }, [mealId, currentUserId]);

  const addLine = (ingredient: FoodIngredient) => {
    setLines((current) => [...current, toIngredientLine(ingredient)]);
    setNames((current) => new Map(current).set(ingredient.id, ingredient.name));
  };

  const updateQuantity = (index: number, quantity: number) =>
    setLines((current) =>
      current.map((line, lineIndex) =>
        lineIndex === index ? { ...line, displayQuantity: quantity } : line,
      ),
    );

  const removeLine = (index: number) =>
    setLines((current) => current.filter((_, lineIndex) => lineIndex !== index));

  const updateStep = (index: number, step: MealEditorStep) =>
    setSteps((current) => current.map((item, stepIndex) => (stepIndex === index ? step : item)));

  const buildValues = (): MealEditorValues => ({
    title,
    description,
    servings: Number(servings),
    ingredients: lines,
    steps: steps.filter((step) => step.instruction.trim() !== ""),
    coverFileId,
  });

  const save = async () => {
    setSaving(true);
    setSaveFailed(false);
    try {
      const request = toCreateMealRequest(buildValues());
      if (mealId !== undefined && editor.owned && editor.baseVersion !== undefined) {
        await webFoodClient.publishMealVersion(mealId, {
          ...request,
          basedOnVersion: editor.baseVersion,
        });
        navigate(`/meals/${mealId}`);
        return;
      }
      const meal = await webFoodClient.createMeal(request);
      navigate(`/meals/${meal.id}`);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const branch = async () => {
    if (mealId === undefined || editor.baseVersion === undefined) {
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      const forked = await webFoodClient.forkMealVersion(mealId, editor.baseVersion);
      navigate(`/meals/${forked.id}/edit`);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageColumn>
      <div style={mealEditorPageStyle}>
        <Text
          variant="heading"
          textId={
            mealId === undefined ? "food.mealEditor.newHeading" : "food.mealEditor.editHeading"
          }
        />
        {editor.loaded ? null : <Text variant="body" textId="food.mealEditor.loading" />}
        {editor.owned && editor.loaded ? (
          <MealCoverField coverFileId={coverFileId} onChange={setCoverFileId} />
        ) : null}
        <TextField
          label={<Text variant="label" textId="food.mealEditor.title" />}
          value={title}
          disabled={!editor.owned}
          onChange={(event) => setTitle(event.target.value)}
        />
        <TextField
          label={<Text variant="label" textId="food.mealEditor.description" />}
          value={description}
          disabled={!editor.owned}
          onChange={(event) => setDescription(event.target.value)}
        />
        <TextField
          label={<Text variant="label" textId="food.mealEditor.servings" />}
          type="number"
          value={servings}
          disabled={!editor.owned}
          onChange={(event) => setServings(event.target.value)}
        />
        <Text variant="subheading" textId="food.mealEditor.ingredients" />
        {editor.owned ? (
          <>
            <TextField
              label={<Text variant="label" textId="food.mealEditor.searchIngredients" />}
              value={ingredientQuery}
              onChange={(event) => setIngredientQuery(event.target.value)}
            />
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
              {search.ingredients.map((ingredient) => (
                <li key={ingredient.id}>
                  <Button variant="secondary" size="small" onClick={() => addLine(ingredient)}>
                    <Text variant="action" value={ingredient.name} />
                  </Button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
          {lines.map((line, index) => (
            <li
              key={`${line.ingredientId}-${index}`}
              style={{ display: "flex", gap: "8px", alignItems: "center" }}
            >
              <MealIngredientLine
                name={names.get(line.ingredientId) ?? line.ingredientId}
                quantityLabel={String(line.displayQuantity)}
                unitLabel={line.displayUnitCode}
                onRemove={editor.owned ? () => removeLine(index) : undefined}
              />
              {editor.owned ? (
                <TextField
                  label={<Text variant="label" textId="food.mealEditor.quantity" />}
                  type="number"
                  value={String(line.displayQuantity)}
                  onChange={(event) => updateQuantity(index, Number(event.target.value))}
                />
              ) : null}
            </li>
          ))}
        </ul>
        <Text variant="subheading" textId="food.mealEditor.steps" />
        {steps.map((step, index) => (
          <div key={index} style={{ display: "grid", gap: "8px" }}>
            <TextField
              label={<Text variant="label" textId="food.mealEditor.stepInstruction" />}
              value={step.instruction}
              disabled={!editor.owned}
              onChange={(event) => updateStep(index, { ...step, instruction: event.target.value })}
            />
            {editor.owned ? (
              <Button
                variant="ghost"
                size="small"
                onClick={() =>
                  updateStep(index, {
                    ...step,
                    prep: step.prep === undefined ? { leadTimeHours: 1, prepLabel: "" } : undefined,
                  })
                }
              >
                <Text variant="action" textId="food.mealEditor.needsEarlyPrep" />
              </Button>
            ) : null}
            {step.prep === undefined ? null : (
              <>
                <TextField
                  label={<Text variant="label" textId="food.mealEditor.leadTimeHours" />}
                  type="number"
                  value={String(step.prep.leadTimeHours)}
                  disabled={!editor.owned}
                  onChange={(event) =>
                    updateStep(index, {
                      ...step,
                      prep: { ...step.prep!, leadTimeHours: Number(event.target.value) },
                    })
                  }
                />
                <TextField
                  label={<Text variant="label" textId="food.mealEditor.prepLabel" />}
                  value={step.prep.prepLabel}
                  disabled={!editor.owned}
                  onChange={(event) =>
                    updateStep(index, {
                      ...step,
                      prep: { ...step.prep!, prepLabel: event.target.value },
                    })
                  }
                />
              </>
            )}
          </div>
        ))}
        {editor.owned ? (
          <Button
            variant="secondary"
            onClick={() => setSteps((current) => [...current, { instruction: "" }])}
          >
            <Text variant="action" textId="food.mealEditor.addStep" />
          </Button>
        ) : null}
        {saveFailed ? <Text variant="error" textId="food.mealEditor.saveFailed" /> : null}
        {editor.owned ? (
          <Button variant="primary" onClick={save} disabled={saving}>
            <Text variant="action" textId="food.mealEditor.save" />
          </Button>
        ) : (
          <Button variant="primary" onClick={branch} disabled={saving}>
            <Text variant="action" textId="food.mealEditor.branch" />
          </Button>
        )}
      </div>
    </PageColumn>
  );
};

const loadMealForEditing = async (mealId: string, currentUserId: string | undefined) => {
  const meal = await webFoodClient.getMeal(mealId);
  const ingredientIds = [
    ...new Set(meal.currentVersion.ingredients.map((line) => line.ingredientId)),
  ];
  const ingredients = await Promise.all(ingredientIds.map((id) => getFoodIngredient(id)));
  const ingredientsById = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  return {
    values: toEditorValues(meal.currentVersion, ingredientsById),
    names: new Map(ingredients.map((ingredient) => [ingredient.id, ingredient.name])),
    baseVersion: meal.currentVersionNumber,
    owned: currentUserId !== undefined && meal.createdBy === currentUserId,
  };
};
