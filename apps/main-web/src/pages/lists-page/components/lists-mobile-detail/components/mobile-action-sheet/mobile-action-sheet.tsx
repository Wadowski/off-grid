// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, MaterialIcon, Text, cssVar, tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { MobileActionSheetProps } from "./types.js";

const sheetStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[2],
  padding: `${tokens.space[2]} ${tokens.space[2]} ${tokens.space[4]}`,
};

const optionStyle = (current: boolean): CSSProperties => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: tokens.space[2],
  width: "100%",
  minHeight: "2.75rem",
  padding: `${tokens.space[8]} 10px`,
  border: 0,
  borderRadius: tokens.radius.md,
  background: "transparent",
  color: cssVar("color-fg"),
  fontFamily: tokens.font.family.base,
  fontSize: tokens.font.size["headline-sm"],
  lineHeight: tokens.font.lineHeight["headline-sm"],
  fontWeight: current ? tokens.font.weight.semibold : tokens.font.weight.regular,
  textAlign: "start",
  cursor: "pointer",
});

export const MobileActionSheet = ({
  title,
  titleValues,
  items,
  onClose,
  testId,
  itemTestId,
}: MobileActionSheetProps) => {
  const { t } = useTranslation();
  const titleId = useId();

  return (
    <Dialog labelledBy={titleId} onClose={onClose} placement="sheet" testId={testId}>
      <div style={sheetStyle}>
        <h2 id={titleId}>
          <Text variant="heading" textId={title} values={titleValues} />
        </h2>
        {items.map((item) => {
          const current = item.icon === "check";
          const text = item.textId === undefined ? item.label : t(item.textId);
          return (
            <button
              key={item.id}
              type="button"
              className="og-focusable"
              data-testid={itemTestId(item)}
              style={optionStyle(current)}
              onClick={() => {
                onClose();
                item.onSelect();
              }}
            >
              <span>{text}</span>
              {current ? (
                <MaterialIcon name="check" size="1.25rem" color={cssVar("color-accent")} />
              ) : null}
            </button>
          );
        })}
      </div>
    </Dialog>
  );
};
