// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl, Text } from "@offgrid/ui";
import { toListTabTextIds } from "../../to-list-tab-text-ids.js";
import type { MobileItemViewToggleProps } from "./types.js";

export const MobileItemViewToggle = ({
  listType,
  tab,
  openCount,
  doneCount,
  onChange,
}: MobileItemViewToggleProps) => {
  const textIds = toListTabTextIds(listType);
  return (
    <SegmentedControl
      labelTextId="lists.mobile.itemsToggleLabel"
      size="touch"
      value={tab}
      onChange={onChange}
      options={[
        {
          value: "open",
          label: (
            <>
              <Text variant="action" element="span" textId={textIds.open} />
              <Text variant="caption" element="span" value={` · ${openCount}`} />
            </>
          ),
        },
        {
          value: "done",
          label: (
            <>
              <Text variant="action" element="span" textId={textIds.done} />
              <Text variant="caption" element="span" value={` · ${doneCount}`} />
            </>
          ),
        },
      ]}
    />
  );
};
