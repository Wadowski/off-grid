// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Fragment, useId } from "react";
import { Dialog } from "../dialog/dialog.js";
import { MenuItem } from "../menu/components/menu-item/menu-item.js";
import { menuDividerStyle } from "../menu/styles.js";
import { Text } from "../text/text.js";
import { actionSheetStyle } from "./styles.js";
import type { ActionSheetProps } from "./types.js";

export const ActionSheet = ({
  title,
  titleValues,
  items,
  onClose,
  testId,
  itemTestId,
}: ActionSheetProps) => {
  const titleId = useId();

  return (
    <Dialog labelledBy={titleId} onClose={onClose} placement="sheet" testId={testId}>
      <div style={actionSheetStyle}>
        <h2 id={titleId}>
          <Text variant="heading" textId={title} values={titleValues} />
        </h2>
        {items.map((item, index) => (
          <Fragment key={item.id}>
            {item.tone === "danger" && index > 0 ? (
              <div role="separator" style={menuDividerStyle} />
            ) : null}
            <MenuItem
              role="button"
              tabIndex={0}
              textId={item.textId}
              label={item.label}
              icon={item.icon}
              tone={item.tone}
              testId={itemTestId(item)}
              onSelect={() => {
                onClose();
                item.onSelect();
              }}
            />
          </Fragment>
        ))}
      </div>
    </Dialog>
  );
};
