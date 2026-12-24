// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import {
  segmentedControlStyle,
  segmentedOptionBaseStyle,
  segmentedOptionCompactStyle,
  segmentedOptionSelectedStyle,
  segmentedOptionTallStyle,
  segmentedOptionTouchStyle,
} from "./styles.js";
import type { SegmentedControlProps, Translate } from "./types.js";

export const SegmentedControl = <Value extends string>({
  label,
  labelTextId,
  options,
  value,
  onChange,
  size = "default",
}: SegmentedControlProps<Value>) => {
  const { t } = useTranslation();
  const translate = t as unknown as Translate;
  const selectedIndex = options.findIndex((option) => option.value === value);

  return (
    <div
      role="group"
      aria-label={labelTextId === undefined ? label : translate(labelTextId)}
      style={segmentedControlStyle(size, selectedIndex, options.length)}
    >
      {selectedIndex >= 0 && (
        <span aria-hidden="true" className="og-segmented-thumb" data-testid="segmented-thumb" />
      )}
      {options.map((option) => {
        const selected = option.value === value;
        const accessibleName =
          option.ariaLabelTextId === undefined ? undefined : translate(option.ariaLabelTextId);
        return (
          <button
            key={option.value}
            type="button"
            className="og-focusable og-segmented-option"
            aria-pressed={selected}
            aria-label={accessibleName}
            title={accessibleName}
            data-testid={`segmented-option-${option.value}`}
            style={{
              ...segmentedOptionBaseStyle,
              ...(size === "compact" ? segmentedOptionCompactStyle : {}),
              ...(size === "touch" ? segmentedOptionTouchStyle : {}),
              ...(size === "tall" ? segmentedOptionTallStyle : {}),
              ...(selected ? segmentedOptionSelectedStyle : {}),
            }}
            onClick={() => onChange(option.value)}
          >
            {option.labelTextId === undefined ? option.label : translate(option.labelTextId)}
          </button>
        );
      })}
    </div>
  );
};
