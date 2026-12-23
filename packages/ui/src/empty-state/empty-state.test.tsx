// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen } from "@testing-library/react";
import i18next from "i18next";
import type { ReactElement } from "react";
import { I18nextProvider } from "react-i18next";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "./empty-state.js";

const i18n = i18next.createInstance();
await i18n.init({
  lng: "en",
  resources: {
    en: {
      translation: {
        emptyState: {
          title: "Nothing here yet",
          hint: "Add an item to see it here.",
          action: "Add item",
        },
      },
    },
  },
});

const renderWithI18n = (element: ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{element}</I18nextProvider>);

const TEST_ID = "test-empty-state";

describe("EmptyState", () => {
  it("shows the default icon and the title, with no hint and no button", () => {
    renderWithI18n(<EmptyState testId={TEST_ID} titleTextId="emptyState.title" />);

    const state = screen.getByTestId(TEST_ID);
    expect(state).toHaveTextContent("Nothing here yet");
    expect(state.querySelector('[data-icon="inbox"]')).not.toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(state.childElementCount).toBe(2);
  });

  it("shows the icon it is given", () => {
    renderWithI18n(
      <EmptyState testId={TEST_ID} titleTextId="emptyState.title" iconName="folder_open" />,
    );

    expect(screen.getByTestId(TEST_ID).querySelector('[data-icon="folder_open"]')).not.toBeNull();
  });

  it("shows no icon when the icon is turned off", () => {
    renderWithI18n(<EmptyState testId={TEST_ID} titleTextId="emptyState.title" iconName={null} />);

    expect(screen.getByTestId(TEST_ID).querySelector("[data-icon]")).toBeNull();
  });

  it("shows a plain icon with no tile when the tone is plain", () => {
    renderWithI18n(
      <EmptyState
        testId={TEST_ID}
        titleTextId="emptyState.title"
        iconName="search_off"
        iconTone="plain"
      />,
    );

    const icon = screen.getByTestId(TEST_ID).querySelector('[data-icon="search_off"]');
    expect(icon?.parentElement).toBe(screen.getByTestId(TEST_ID));
  });

  it("shows the hint in the hint variant it is given", () => {
    renderWithI18n(
      <EmptyState
        testId={TEST_ID}
        titleTextId="emptyState.title"
        hintTextId="emptyState.hint"
        hintVariant="body"
      />,
    );

    expect(screen.getByText("Add an item to see it here.").tagName).toBe("P");
  });

  it("uses the caption variant for the hint by default", () => {
    renderWithI18n(
      <EmptyState testId={TEST_ID} titleTextId="emptyState.title" hintTextId="emptyState.hint" />,
    );

    expect(screen.getByText("Add an item to see it here.").tagName).toBe("SPAN");
  });

  it("renders the action button and calls its handler when it is clicked", () => {
    const onClick = vi.fn();
    renderWithI18n(
      <EmptyState
        testId={TEST_ID}
        titleTextId="emptyState.title"
        action={{ textId: "emptyState.action", testId: "empty-action", onClick }}
      />,
    );

    fireEvent.click(screen.getByTestId("empty-action"));

    expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("announces itself as a status only when it is given that role", () => {
    renderWithI18n(
      <>
        <EmptyState testId="announced" titleTextId="emptyState.title" role="status" />
        <EmptyState testId="silent" titleTextId="emptyState.title" />
      </>,
    );

    expect(screen.getByTestId("announced")).toHaveAttribute("role", "status");
    expect(screen.getByTestId("silent")).not.toHaveAttribute("role");
  });

  it("aligns its content to the start when the layout is start", () => {
    renderWithI18n(
      <EmptyState testId={TEST_ID} titleTextId="emptyState.title" layout="start" iconName={null} />,
    );

    expect(screen.getByTestId(TEST_ID).style.textAlign).toBe("start");
  });

  it("has no axe violations with a hint and an action", async () => {
    const { container } = renderWithI18n(
      <main>
        <EmptyState
          testId={TEST_ID}
          titleTextId="emptyState.title"
          hintTextId="emptyState.hint"
          action={{ textId: "emptyState.action", testId: "empty-action" }}
        />
      </main>,
    );

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });

  it("shows the action with its icon and the chosen variant", () => {
    renderWithI18n(
      <EmptyState
        testId={TEST_ID}
        titleTextId="emptyState.title"
        action={{
          textId: "emptyState.action",
          testId: "empty-action",
          variant: "primary",
          iconName: "add",
        }}
      />,
    );

    const action = screen.getByTestId("empty-action");
    expect(action.querySelector('[data-icon="add"]')).not.toBeNull();
    expect(action.style.background).toBe("var(--og-color-accent)");
  });
});
