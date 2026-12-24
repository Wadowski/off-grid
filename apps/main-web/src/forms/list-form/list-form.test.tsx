// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ListForm } from "./list-form.js";
import type { ListFormProps } from "./types.js";

const renderForm = (overrides: Partial<ListFormProps> = {}) => {
  const props: ListFormProps = {
    families: [{ id: "f1", name: "Home" }] as ListFormProps["families"],
    defaults: { listType: "general", familyId: null },
    status: "idle",
    onSubmit: vi.fn(async () => undefined),
    onCancel: vi.fn(),
    onDirtyChange: vi.fn(),
    ...overrides,
  };
  render(<ListForm {...props} />);
  return props;
};

const typeName = (value: string) =>
  fireEvent.change(screen.getByTestId("new-list-name"), { target: { value } });

const submit = () => fireEvent.click(screen.getByTestId("new-list-submit"));

describe("ListForm", () => {
  afterEach(cleanup);

  it("starts with the defaults it is given", () => {
    renderForm({ defaults: { listType: "shopping", familyId: "f1" } });

    expect(screen.getByRole("button", { name: "Shopping" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("combobox", { name: "Where" })).toHaveValue("f1");
  });

  it("hides the place when the person has no family", () => {
    renderForm({ families: [] });

    expect(screen.queryByRole("combobox", { name: "Where" })).toBeNull();
  });

  it("asks for a name instead of submitting a blank one", () => {
    const props = renderForm();
    typeName("   ");

    submit();

    expect(screen.getByText("Enter a name for the list.")).toBeInTheDocument();
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it("submits the trimmed name with the chosen type and place", () => {
    const props = renderForm();
    typeName("  Groceries ");
    fireEvent.click(screen.getByRole("button", { name: "Shopping" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Where" }), { target: { value: "f1" } });

    submit();

    expect(props.onSubmit).toHaveBeenCalledWith({
      title: "Groceries",
      listType: "shopping",
      familyId: "f1",
    });
  });

  it("shows the failure and keeps the button busy while saving", () => {
    renderForm({ status: "failed" });
    expect(screen.getByRole("alert")).toHaveTextContent("Could not create the list. Try again.");
    cleanup();

    renderForm({ status: "saving" });
    expect(screen.getByTestId("new-list-submit")).toBeDisabled();
    expect(screen.getByText("Creating…")).toBeInTheDocument();
  });
});
