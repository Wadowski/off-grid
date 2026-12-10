// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import i18next from "i18next";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import { describe, expect, it, vi } from "vitest";
import { SegmentedControl } from "./segmented-control.js";

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        "calendar.viewControl": "Calendar view",
        "calendar.views.agenda": "Agenda",
        "calendar.views.day": "Day",
        "calendar.views.week": "Week",
      },
    },
  },
});

const renderWithI18n = (element: ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>);

const options = [
  { value: "agenda", label: "Agenda" },
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
] as const;

describe("SegmentedControl", () => {
  it("names the group and marks only the current option as pressed", () => {
    render(
      <SegmentedControl label="Calendar view" options={options} value="day" onChange={vi.fn()} />,
    );

    expect(screen.getByRole("group", { name: "Calendar view" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Agenda" })).toHaveAttribute("aria-pressed", "false");
  });

  it("names the group and the options from their translation ids", () => {
    renderWithI18n(
      <SegmentedControl
        labelTextId="calendar.viewControl"
        options={[
          { value: "agenda", labelTextId: "calendar.views.agenda" },
          { value: "day", labelTextId: "calendar.views.day" },
          { value: "week", labelTextId: "calendar.views.week" },
        ]}
        value="day"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("group", { name: "Calendar view" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Day" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Week" })).toHaveAttribute("aria-pressed", "false");
  });

  it("reports the chosen value when an unselected option is activated", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl label="Calendar view" options={options} value="day" onChange={onChange} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Week" }));

    expect(onChange).toHaveBeenCalledWith("week");
  });

  it("passes a test id per option", () => {
    render(
      <SegmentedControl
        label="Calendar view"
        options={options}
        value="agenda"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("segmented-option-week")).toHaveTextContent("Week");
  });

  it("keeps the focus ring class so the shared focus style applies", () => {
    render(
      <SegmentedControl
        label="Calendar view"
        options={options}
        value="agenda"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Agenda" })).toHaveClass("og-focusable");
  });

  it("draws a decorative thumb under the selected option, hidden from assistive technology", () => {
    const { rerender } = render(
      <SegmentedControl label="Calendar view" options={options} value="day" onChange={vi.fn()} />,
    );

    const thumb = screen.getByTestId("segmented-thumb");
    expect(thumb).toHaveAttribute("aria-hidden", "true");
    expect(thumb).toHaveClass("og-segmented-thumb");
    expect(screen.getByRole("group", { name: "Calendar view" })).toHaveStyle({
      "--og-segment-index": "1",
      "--og-segment-count": "3",
    } as unknown as Record<string, string>);

    rerender(
      <SegmentedControl label="Calendar view" options={options} value="week" onChange={vi.fn()} />,
    );

    expect(screen.getByRole("group", { name: "Calendar view" })).toHaveStyle({
      "--og-segment-index": "2",
    } as unknown as Record<string, string>);
  });

  it("names an icon-only option from its aria label text id and keeps the pressed state", () => {
    renderWithI18n(
      <SegmentedControl
        size="compact"
        labelTextId="calendar.viewControl"
        options={[
          {
            value: "agenda",
            label: <span aria-hidden="true">A</span>,
            ariaLabelTextId: "calendar.views.agenda",
          },
          { value: "day", label: "D", ariaLabelTextId: "calendar.views.day" },
        ]}
        value="day"
        onChange={vi.fn()}
      />,
    );

    const day = screen.getByRole("button", { name: "Day" });
    expect(day).toHaveAttribute("title", "Day");
    expect(day).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Agenda" })).toHaveAttribute("aria-pressed", "false");
  });

  it("sizes each option to a 44 pixel touch target when the touch size is used", () => {
    renderWithI18n(
      <SegmentedControl
        size="touch"
        labelTextId="calendar.viewControl"
        options={[
          { value: "agenda", label: "A", ariaLabelTextId: "calendar.views.agenda" },
          { value: "day", label: "D", ariaLabelTextId: "calendar.views.day" },
        ]}
        value="day"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Day" })).toHaveStyle({
      width: "44px",
      height: "44px",
    });
  });

  it("has no axe violations", async () => {
    const { container } = render(
      <SegmentedControl
        label="Calendar view"
        options={options}
        value="agenda"
        onChange={vi.fn()}
      />,
    );

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  }, 30_000);

  it("gives each option the hover and press class", () => {
    render(
      <SegmentedControl
        label="View"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
        ]}
        value="day"
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Week" })).toHaveClass("og-segmented-option");
  });
});
