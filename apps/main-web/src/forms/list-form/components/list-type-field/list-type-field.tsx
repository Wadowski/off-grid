// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl, Text } from "@offgrid/ui";
import { listFormFieldStyle } from "../../styles.js";
import type { ListTypeFieldProps } from "../../types.js";

export const ListTypeField = ({ value, onChange }: ListTypeFieldProps) => (
  <div style={listFormFieldStyle} data-testid="new-list-type">
    <Text variant="label" textId="lists.create.type" />
    <SegmentedControl
      labelTextId="lists.create.type"
      options={[
        { value: "general", labelTextId: "lists.create.typeGeneral" },
        { value: "shopping", labelTextId: "lists.create.typeShopping" },
      ]}
      value={value}
      onChange={onChange}
    />
  </div>
);
