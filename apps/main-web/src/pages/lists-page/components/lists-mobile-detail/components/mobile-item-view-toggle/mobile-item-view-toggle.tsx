// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toListTabTextIds } from "../../../../../../lists/items/to-list-tab-text-ids.js";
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

  return (
    <SegmentedControl
      labelTextId="lists.mobile.itemsToggleLabel"
      size="touch"
      value={tab}
      onChange={onChange}
      options={[
        {
          value: "open",
          label: t("lists.mobile.openTab", { label: t(textIds.open), count: openCount }),
        },
        {
          value: "done",
          label: t("lists.mobile.openTab", { label: t(textIds.done), count: doneCount }),
        },
      ]}
    />
  );
};
