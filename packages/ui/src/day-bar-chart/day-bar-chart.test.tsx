// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DayBarChart } from "./day-bar-chart.js";

const bars = [
  {
    id: "2026-03-02",
    label: "Mon 2",
    valueLabel: "800",
    accessibleName: "Mon 2: 800 kcal. Show day",
    ratio: 1,
    striped: false,
  },
  {
    id: "2026-03-03",
    label: "Tue 3",
    valueLabel: "400*",
    accessibleName: "Tue 3: 400 kcal, partial. Show day",
    ratio: 0.5,
    striped: true,
  },
];

const barOf = (name: string): HTMLElement =>
  screen.getByRole("button", { name }).querySelector('[aria-hidden="true"]') as HTMLElement;

describe("DayBarChart", () => {
  it("names each day and reports the chosen one", () => {
    const onSelect = vi.fn();
    render(<DayBarChart bars={bars} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: "Tue 3: 400 kcal, partial. Show day" }));

    expect(onSelect).toHaveBeenCalledWith("2026-03-03");
    expect(screen.getByText("400*")).toBeInTheDocument();
  });

  it("draws bars in proportion to their ratio and stripes the marked ones", () => {
    render(<DayBarChart bars={bars} onSelect={vi.fn()} />);

    expect(barOf("Mon 2: 800 kcal. Show day").style.height).toBe("7.5rem");
    expect(barOf("Tue 3: 400 kcal, partial. Show day").style.height).toBe("3.75rem");
    expect(barOf("Tue 3: 400 kcal, partial. Show day").getAttribute("style")).toContain(
      "repeating-linear-gradient",
    );
  });

  it("reads the day before its value, so the accessible name contains the visible text", () => {
    render(<DayBarChart bars={bars} onSelect={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Mon 2: 800 kcal. Show day" }).textContent).toBe(
      "Mon 2 800",
    );
  });
});
