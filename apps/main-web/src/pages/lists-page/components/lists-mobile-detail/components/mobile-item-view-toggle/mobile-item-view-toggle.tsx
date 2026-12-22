// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { toListTabTextIds } from "../../to-list-tab-text-ids.js";
import type { MobileItemViewToggleProps } from "./types.js";

const trackStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  padding: "3px",
  borderRadius: tokens.radius.md,
  background: cssVar("color-surface-2"),
};

const optionLabelStyle: CSSProperties = {
  fontFamily: tokens.font.family.base,
  fontSize: tokens.font.size["body-md"],
  lineHeight: tokens.font.lineHeight["body-md"],
  letterSpacing: tokens.font.letterSpacing["body-md"],
  fontWeight: tokens.font.weight.medium,
  color: "inherit",
};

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
    { value: "open", text: t(textIds.open), count: openCount },
    { value: "done", text: t(textIds.done), count: doneCount },
  ] as const;

  return (
    <div role="group" aria-label={t("lists.mobile.itemsToggleLabel")} style={trackStyle}>
      {options.map((option) => {
        const selected = option.value === tab;
        return (
          <Button
            key={option.value}
            variant={selected ? "secondary" : "ghost"}
            size="icon"
            fullWidth
            aria-pressed={selected}
            data-testid={`segmented-option-${option.value}`}
            onClick={() => onChange(option.value)}
          >
            <span style={optionLabelStyle}>{`${option.text} · ${option.count}`}</span>
          </Button>
        );
      })}
    </div>
  );
};
