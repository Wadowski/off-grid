// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { CategoryAddRow } from "../category-add-row/category-add-row.js";
import { addCategoryStyle } from "./styles.js";
import type { AddCategoryProps } from "./types.js";

export const AddCategory = ({ onCategoryAdded }: AddCategoryProps) => {
  const [adding, setAdding] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setAdding(false);
    openButtonRef.current?.focus();
  };

  return (
    <div style={addCategoryStyle}>
      <Button
        ref={openButtonRef}
        variant="ghost"
        aria-expanded={adding}
        data-testid="category-add-open"
        onClick={() => setAdding(true)}
      >
        <MaterialIcon name="add" size="1.125rem" color="currentColor" />
        <Text variant="action" textId="food.ingredients.form.addCategory" />
      </Button>
      {adding ? (
        <CategoryAddRow
          onAdded={(category) => {
            close();
            onCategoryAdded(category);
          }}
          onCancel={close}
        />
      ) : null}
    </div>
  );
};
