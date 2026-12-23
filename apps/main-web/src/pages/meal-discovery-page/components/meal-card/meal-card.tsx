// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { toNutrientCells } from "../../../../meals/to-nutrient-cells.js";
import { MealCover } from "../meal-cover/meal-cover.js";
import {
  mealCardActionLabelStyle,
  mealCardActionStyle,
  mealCardAmountStyle,
  mealCardBodyStyle,
  mealCardInheritStyle,
  mealCardLinkStyle,
  mealCardMetaStyle,
  mealCardNutrientStyle,
  mealCardNutrientsStyle,
  mealCardStyle,
  mealCardTitleStyle,
} from "./styles.js";
import type { MealCardViewProps } from "./types.js";

export const MealCardView = ({ card, onAddToPlan }: MealCardViewProps) => {
  const { t } = useTranslation();
  const cells = toNutrientCells(card);

  return (
    <article style={mealCardStyle} data-testid="meal-card">
      <MealCover fileId={card.coverFileId} />
      <div style={mealCardBodyStyle}>
        <Link to={`/meals/${card.mealId}`} style={mealCardLinkStyle} data-testid="meal-card-title">
          <Text variant="body" value={card.title} style={mealCardTitleStyle} />
        </Link>
        <Text variant="caption" value={card.typeNames.join(" · ")} style={mealCardMetaStyle} />
        <dl style={mealCardNutrientsStyle}>
          {cells.map((cell) => (
            <div key={cell.labelTextId} style={mealCardNutrientStyle}>
              <dt style={mealCardMetaStyle}>
                <Text variant="caption" textId={cell.labelTextId} style={mealCardInheritStyle} />
              </dt>
              <dd style={mealCardAmountStyle} data-testid={`meal-card-${cell.code}`}>
                {cell.amount === undefined ? (
                  <Text
                    variant="body"
                    element="span"
                    textId="food.discovery.unknownAmount"
                    style={mealCardInheritStyle}
                  />
                ) : cell.code === "energy" ? (
                  <Text
                    variant="body"
                    element="span"
                    value={`${cell.amount}${cell.partial ? "*" : ""}`}
                    style={mealCardInheritStyle}
                  />
                ) : (
                  <Text
                    variant="body"
                    element="span"
                    textId="food.discovery.grams"
                    style={mealCardInheritStyle}
                    values={{ amount: `${cell.amount}${cell.partial ? "*" : ""}` }}
                  />
                )}
              </dd>
            </div>
          ))}
        </dl>
        <span style={mealCardMetaStyle}>
          <Text
            variant="caption"
            textId={
              cells.some((cell) => cell.partial)
                ? "food.discovery.partialNote"
                : "food.discovery.perServing"
            }
          />
        </span>
        <div style={mealCardActionStyle}>
          <Button
            variant="secondary"
            aria-label={t("food.discovery.addToPlanLabel", { title: card.title })}
            data-testid="meal-card-add"
            onClick={() => onAddToPlan(card)}
          >
            <span style={mealCardActionLabelStyle}>
              <MaterialIcon name="add" size="18px" color="currentColor" />
              <Text variant="action" textId="food.discovery.addToPlan" />
            </span>
          </Button>
        </div>
      </div>
    </article>
  );
};
