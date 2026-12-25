// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { NEW_LIST_FORM_COPY } from "./constants.js";
import { ListTitleForm } from "./list-title-form.js";
import type { ListTitleFormProps } from "./types.js";

const BEN = { userId: "ben", displayName: "Ben" };

const renderForm = (overrides: Partial<ListTitleFormProps> = {}) => {
  const props: ListTitleFormProps = {
    copy: NEW_LIST_FORM_COPY,
    status: "idle",
    errorTextId: null,
    mentionables: { status: "ready", people: [BEN], refreshIfStale: vi.fn() },
    onSubmit: vi.fn(),
    onCancel: vi.fn(),
    onDirtyChange: vi.fn(),
    ...overrides,
  };
  const view = render(<ListTitleForm {...props} />);
  return { ...view, props };
};

const field = () => screen.getByTestId("new-list-title") as HTMLInputElement;

const type = (value: string) => {
  fireEvent.change(field(), { target: { value } });
  fireEvent.keyUp(field(), { key: value.at(-1) });
};

describe("ListTitleForm", () => {
  it("asks for a title and does not submit an empty one", () => {
    const { props } = renderForm();

    fireEvent.click(screen.getByTestId("new-list-submit"));

    expect(screen.getByText("Enter a title.")).toBeInTheDocument();
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it("keeps a title that is too long and says so", () => {
    const { props } = renderForm();
    type("a".repeat(201));

    fireEvent.click(screen.getByTestId("new-list-submit"));

    expect(screen.getByText("Use 200 characters or fewer.")).toBeInTheDocument();
    expect(field().value).toHaveLength(201);
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it("submits the trimmed title", () => {
    const { props } = renderForm();
    type("  Camping  ");

    fireEvent.click(screen.getByTestId("new-list-submit"));

    expect(props.onSubmit).toHaveBeenCalledWith("Camping");
  });

  it("writes the name picked with Enter and does not submit", async () => {
    const { props } = renderForm();
    type("Ask @be");

    const handled = !fireEvent.keyDown(field(), { key: "Enter" });

    expect(handled).toBe(true);
    await waitFor(() => expect(field()).toHaveValue("Ask @Ben "));
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it("closes the picker on Escape and keeps the text", () => {
    renderForm();
    type("Ask @be");
    expect(field()).toHaveAttribute("aria-expanded", "true");

    const prevented = !fireEvent.keyDown(field(), { key: "Escape" });

    expect(prevented).toBe(true);
    expect(screen.queryByTestId("mention-picker")).toBeNull();
    expect(field()).toHaveValue("Ask @be");
  });

  it("says that no one else can see the list when nobody can be mentioned", () => {
    renderForm({ mentionables: { status: "ready", people: [], refreshIfStale: vi.fn() } });

    type("@");

    expect(screen.getByTestId("mention-picker")).toHaveTextContent("No one else can see this list");
  });

  it("has no axe violations with the picker open", async () => {
    const { container } = renderForm();
    type("@");

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
