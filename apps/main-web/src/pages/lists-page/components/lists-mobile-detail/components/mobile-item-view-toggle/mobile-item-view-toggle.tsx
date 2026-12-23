// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toListTabTextIds } from "../../../../../../lists/items/to-list-tab-text-ids.js";
import { mobileItemViewToggleStyle } from "./styles.js";
import type { MobileItemViewToggleProps } from "./types.js";

export const MobileItemViewToggle = ({
  listType,
  tab,
  openCount,
  doneCount,
  onChange,
}: MobileItemViewToggleProps) => {
  const { t } = useTranslation();
  const textIds = toListTabTextIds(listType);
  const options = [
    { value: "open", label: t(textIds.open), count: openCount },
    { value: "done", label: t(textIds.done), count: doneCount },
  ] as const;

  return (
    <div
      role="group"
      aria-label={t("lists.mobile.itemsToggleLabel")}
      style={mobileItemViewToggleStyle}
    >
      {options.map((option) => (
        <Button
          key={option.value}
          variant={option.value === tab ? "primary" : "ghost"}
          size="icon"
          fullWidth
          aria-pressed={option.value === tab}
          data-testid={`segmented-option-${option.value}`}
          onClick={() => onChange(option.value)}
        >
          <Text
            variant="action"
            textId="lists.mobile.openTab"
            values={{ label: option.label, count: option.count }}
          />
        </Button>
      ))}
    </div>
  );
};
