// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MealIngredientLine, Text, TextField } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { webFoodClient } from "../../api/web-api-client.js";
import { useIngredientSearch } from "../../food/use-ingredient-search.js";
import type { FoodIngredient } from "../../food/types.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { toCreateMealRequest } from "../../meals/to-create-meal-request.js";
import type { MealEditorStep } from "../../meals/to-create-meal-request.js";
import { mealEditorPageStyle } from "./styles.js";

type IngredientLine = {
  readonly ingredientId: string;
  readonly name: string;
  readonly displayQuantity: number;
  readonly displayUnitCode: "g" | "ml" | "piece";
  readonly optional: false;
};

type EditableStep = MealEditorStep;

const DEFAULT_QUANTITY = 100;

const toIngredientLine = (ingredient: FoodIngredient): IngredientLine => ({
  ingredientId: ingredient.id,
  name: ingredient.name,
  displayQuantity: DEFAULT_QUANTITY,
  displayUnitCode: ingredient.unit === "piece" ? "piece" : ingredient.unit === "ml" ? "ml" : "g",
  optional: false,
});

export const MealEditorPage = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [servings, setServings] = useState("2");
  const [ingredientQuery, setIngredientQuery] = useState("");
  const [lines, setLines] = useState<readonly IngredientLine[]>([]);
  const [steps, setSteps] = useState<readonly EditableStep[]>([{ instruction: "" }]);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const search = useIngredientSearch({ query: ingredientQuery, categoryCode: "" });

  const addLine = (ingredient: FoodIngredient) =>
    setLines((current) => [...current, toIngredientLine(ingredient)]);

  const updateQuantity = (index: number, quantity: number) =>
    setLines((current) =>
      current.map((line, lineIndex) =>
        lineIndex === index ? { ...line, displayQuantity: quantity } : line,
      ),
    );

  const removeLine = (index: number) =>
    setLines((current) => current.filter((_, lineIndex) => lineIndex !== index));

  const updateStep = (index: number, step: EditableStep) =>
    setSteps((current) => current.map((item, stepIndex) => (stepIndex === index ? step : item)));

  const save = async () => {
    setSaving(true);
    setSaveFailed(false);
    try {
      const meal = await webFoodClient.createMeal(
        toCreateMealRequest({
          title,
          description,
          servings: Number(servings),
          ingredients: lines,
          steps: steps.filter((step) => step.instruction.trim() !== ""),
        }),
      );
      navigate(`/meals/${meal.id}`);
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageColumn>
      <div style={mealEditorPageStyle}>
        <Text variant="heading" textId="food.mealEditor.newHeading" />
        <TextField
          label={<Text variant="label" textId="food.mealEditor.title" />}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <TextField
          label={<Text variant="label" textId="food.mealEditor.description" />}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        <TextField
          label={<Text variant="label" textId="food.mealEditor.servings" />}
          type="number"
          value={servings}
          onChange={(event) => setServings(event.target.value)}
        />
        <Text variant="subheading" textId="food.mealEditor.ingredients" />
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
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
          {lines.map((line, index) => (
            <li
              key={`${line.ingredientId}-${index}`}
              style={{ display: "flex", gap: "8px", alignItems: "center" }}
            >
              <MealIngredientLine
                name={line.name}
                quantityLabel={String(line.displayQuantity)}
                unitLabel={line.displayUnitCode}
                onRemove={() => removeLine(index)}
              />
              <TextField
                label={<Text variant="label" textId="food.mealEditor.quantity" />}
                type="number"
                value={String(line.displayQuantity)}
                onChange={(event) => updateQuantity(index, Number(event.target.value))}
              />
            </li>
          ))}
        </ul>
        <Text variant="subheading" textId="food.mealEditor.steps" />
        {steps.map((step, index) => (
          <div key={index} style={{ display: "grid", gap: "8px" }}>
            <TextField
              label={<Text variant="label" textId="food.mealEditor.stepInstruction" />}
              value={step.instruction}
              onChange={(event) => updateStep(index, { ...step, instruction: event.target.value })}
            />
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
            {step.prep === undefined ? null : (
              <>
                <TextField
                  label={<Text variant="label" textId="food.mealEditor.leadTimeHours" />}
                  type="number"
                  value={String(step.prep.leadTimeHours)}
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
        <Button
          variant="secondary"
          onClick={() => setSteps((current) => [...current, { instruction: "" }])}
        >
          <Text variant="action" textId="food.mealEditor.addStep" />
        </Button>
        {saveFailed ? <Text variant="error" textId="food.mealEditor.saveFailed" /> : null}
        <Button variant="primary" onClick={save} disabled={saving}>
          <Text variant="action" textId="food.mealEditor.save" />
        </Button>
      </div>
    </PageColumn>
  );
};
