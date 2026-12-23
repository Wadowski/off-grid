// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState } from "@offgrid/ui";
import { useNavigate } from "react-router-dom";
import { noMealsStyle } from "./styles.js";

export const NoMealsState = () => {
  const navigate = useNavigate();

  return (
    <div style={noMealsStyle}>
      <EmptyState
        testId="planner-no-meals"
        iconName="restaurant"
        iconSize="28px"
        iconTileSize="3.5rem"
        titleTextId="food.planner.empty.title"
        hintTextId="food.planner.empty.hint"
        hintVariant="body"
        action={{
          textId: "food.planner.empty.action",
          testId: "planner-create-meal",
          variant: "primary",
          iconName: "add",
          onClick: () => navigate("/meals/new"),
        }}
      />
    </div>
  );
};
