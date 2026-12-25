// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "../material-icon/material-icon.js";
import {
  filterChipBaseStyle,
  filterChipCountStyle,
  filterChipDotStyle,
  filterChipOutlinedSelectedStyle,
  filterChipOutlinedStyle,
  filterChipSelectedStyle,
  filterChipSizeStyles,
} from "./styles.js";
import type { FilterChipProps } from "./types.js";

export const FilterChip = ({
  label,
  selected,
  onToggle,
  dotColor,
  count,
  showCheck = false,
  size = "default",
  outlined = false,
  ...rest
}: FilterChipProps) => (
  <button
    type="button"
    className="og-focusable og-chip"
    aria-pressed={selected}
    style={{
      ...filterChipBaseStyle,
      ...filterChipSizeStyles[size],
      ...(selected ? filterChipSelectedStyle : {}),
      ...(outlined ? filterChipOutlinedStyle : {}),
      ...(outlined && selected ? filterChipOutlinedSelectedStyle : {}),
    }}
    onClick={onToggle}
    {...rest}
  >
    {dotColor === undefined ? null : (
      <span aria-hidden="true" style={{ ...filterChipDotStyle, background: dotColor }} />
    )}
    {showCheck && selected ? (
      <MaterialIcon name="check" size="0.875rem" color="currentColor" />
    ) : null}
    {label}
    {count === undefined ? null : (
      <>
        {" "}
        <span style={filterChipCountStyle}>{count}</span>
      </>
    )}
  </button>
);
