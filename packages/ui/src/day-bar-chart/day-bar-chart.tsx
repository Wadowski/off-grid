// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  dayBarButtonStyle,
  dayBarChartStyle,
  dayBarLabelStyle,
  dayBarStyle,
  dayBarValueStyle,
} from "./styles.js";
import type { DayBarChartProps } from "./types.js";

export const DayBarChart = ({ bars, onSelect, size = "default", testId }: DayBarChartProps) => (
  <div style={dayBarChartStyle} data-testid={testId}>
    {bars.map((bar) => (
      <button
        key={bar.id}
        type="button"
        className="og-focusable"
        aria-label={bar.accessibleName}
        data-testid={`day-bar-${bar.id}`}
        style={dayBarButtonStyle}
        onClick={() => onSelect(bar.id)}
      >
        <span style={dayBarLabelStyle}>{bar.label}</span>{" "}
        <span style={dayBarValueStyle}>{bar.valueLabel}</span>
        <span aria-hidden="true" style={dayBarStyle(size, bar.ratio, bar.striped)} />
      </button>
    ))}
  </div>
);
