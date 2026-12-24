// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { optionStyle, sheetStyle } from "./styles.js";
import type { MobileActionSheetProps } from "./types.js";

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
              style={optionStyle(current, item.tone === "danger")}
              onClick={() => {
                onClose();
                item.onSelect();
              }}
            >
              <MaterialIcon name={item.icon} size="1.25rem" color="currentColor" />
              <span>{text}</span>
            </button>
          );
        })}
      </div>
    </Dialog>
  );
};
