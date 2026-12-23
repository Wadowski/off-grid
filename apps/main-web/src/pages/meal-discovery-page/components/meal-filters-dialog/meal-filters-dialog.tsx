// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, ChoiceChips, type ChoiceChip, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useRef } from "react";
import {
  ANY_PREP_TIME_CODE,
  EMPTY_DISCOVERY_FILTERS,
  PREP_TIME_OPTIONS_MINUTES,
} from "../../../../food/constants.js";
import { toggleCode } from "../../../../food/toggle-code.js";
import { useFoodReferenceData } from "../../../../food/use-food-reference-data.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import {
  filtersActionsStyle,
  filtersDialogStyle,
  filtersGroupStyle,
  filtersLegendStyle,
  filtersHeaderStyle,
  filtersNoteStyle,
  filtersSheetStyle,
} from "./styles.js";
import type { MealFiltersDialogProps } from "./types.js";

export const MealFiltersDialog = ({
  filters,
  mealTypes,
  onChange,
  onClose,
}: MealFiltersDialogProps) => {
  const narrow = useIsNarrow();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { reference, status } = useFoodReferenceData();
  const close = () => dialogRef.current?.close();

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="meal-filters-heading"
      onClose={onClose}
      placement={narrow ? "sheet" : "center"}
      style={narrow ? filtersSheetStyle : filtersDialogStyle}
      testId="meal-filters-dialog"
    >
      <div style={filtersHeaderStyle}>
        <div id="meal-filters-heading">
          <Text variant="subheading" textId="food.discovery.filters" />
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          ariaLabelTextId="food.discovery.close"
          data-testid="meal-filters-close"
        >
          <MaterialIcon name="close" size="20px" color="currentColor" />
        </Button>
      </div>
      <fieldset style={filtersGroupStyle}>
        <legend style={filtersLegendStyle}>
          <Text variant="label" textId="food.discovery.mealType" />
        </legend>
        <ChoiceChips
          choices={mealTypes.map((type) => ({ code: type.code, label: type.name }))}
          selected={filters.typeCodes}
          onToggle={(code) =>
            onChange({ ...filters, typeCodes: toggleCode(filters.typeCodes, code) })
          }
        />
      </fieldset>
      {status === "failed" ? (
        <Text variant="error" role="alert" textId="food.discovery.filtersFailed" />
      ) : null}
      <fieldset style={filtersGroupStyle}>
        <legend style={filtersLegendStyle}>
          <Text variant="label" textId="food.discovery.diet" />
        </legend>
        <ChoiceChips
          choices={(reference?.dietTypes ?? []).map((type) => ({
            code: type.code,
            label: type.name,
          }))}
          selected={filters.dietTypeCodes}
          onToggle={(code) =>
            onChange({ ...filters, dietTypeCodes: toggleCode(filters.dietTypeCodes, code) })
          }
        />
      </fieldset>
      <fieldset style={filtersGroupStyle}>
        <legend style={filtersLegendStyle}>
          <Text variant="label" textId="food.discovery.allergens" />
        </legend>
        <ChoiceChips
          choices={(reference?.allergens ?? []).map((allergen) => ({
            code: allergen.code,
            label: allergen.name,
          }))}
          selected={filters.allergenCodes}
          onToggle={(code) =>
            onChange({ ...filters, allergenCodes: toggleCode(filters.allergenCodes, code) })
          }
        />
      </fieldset>
      <fieldset style={filtersGroupStyle}>
        <legend style={filtersLegendStyle}>
          <Text variant="label" textId="food.discovery.prepTime" />
        </legend>
        <ChoiceChips
          choices={[
            { code: ANY_PREP_TIME_CODE, textId: "food.discovery.anyPrepTime" },
            ...PREP_TIME_OPTIONS_MINUTES.map((minutes): ChoiceChip => ({
              code: String(minutes),
              textId: "food.discovery.upToMinutes",
              values: { minutes },
            })),
          ]}
          selected={[String(filters.maxPrepMinutes ?? ANY_PREP_TIME_CODE)]}
          onToggle={(code) =>
            onChange({
              ...filters,
              maxPrepMinutes: code === ANY_PREP_TIME_CODE ? undefined : Number(code),
            })
          }
        />
        <span style={filtersNoteStyle}>
          <Text variant="caption" textId="food.discovery.prepTimeNote" />
        </span>
      </fieldset>
      <div style={filtersActionsStyle}>
        <Button
          variant="secondary"
          fullWidth={narrow}
          data-testid="meal-filters-clear"
          onClick={() => onChange({ ...EMPTY_DISCOVERY_FILTERS, query: filters.query })}
        >
          <Text variant="action" textId="food.discovery.clearFilters" />
        </Button>
        <Button fullWidth={narrow} data-testid="meal-filters-show" onClick={close}>
          <Text variant="action" textId="food.discovery.showMeals" />
        </Button>
      </div>
    </Dialog>
  );
};
