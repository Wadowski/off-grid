// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  nutrientNameCellStyle,
  nutrientNameHeadStyle,
  nutrientTableStyle,
  nutrientValueCellStyle,
  nutrientValueHeadStyle,
} from "./styles.js";
import type { NutrientTableProps } from "./types.js";

export const NutrientTable = ({ nameLabel, columns, rows, testId }: NutrientTableProps) => (
  <table style={nutrientTableStyle} data-testid={testId}>
    <thead>
      <tr>
        <th scope="col" style={nutrientNameHeadStyle}>
          {nameLabel}
        </th>
        {columns.map((column) => (
          <th key={column.id} scope="col" style={nutrientValueHeadStyle}>
            {column.label}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row.id}>
          <th scope="row" style={nutrientNameCellStyle}>
            {row.name}
          </th>
          {columns.map((column, index) => (
            <td key={column.id} style={nutrientValueCellStyle}>
              {row.values[index]}
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);
