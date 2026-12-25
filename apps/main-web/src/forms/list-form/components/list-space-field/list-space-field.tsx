// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Select, Text } from "@offgrid/ui";
import { PERSONAL_SPACE_VALUE } from "../../constants.js";
import { listFormFieldStyle } from "../../styles.js";
import type { ListSpaceFieldProps } from "../../types.js";

export const ListSpaceField = ({ familyId, families, onChange }: ListSpaceFieldProps) => (
  <div style={listFormFieldStyle}>
    <Text variant="label" textId="lists.create.space" />
    <Select
      data-testid="new-list-space"
      labelTextId="lists.create.space"
      variant="field"
      options={[
        { value: PERSONAL_SPACE_VALUE, labelTextId: "lists.create.personal" },
        ...families.map((family) => ({ value: family.id, label: family.name })),
      ]}
      value={familyId ?? PERSONAL_SPACE_VALUE}
      onChange={(event) =>
        onChange(event.target.value === PERSONAL_SPACE_VALUE ? null : event.target.value)
      }
    />
  </div>
);
