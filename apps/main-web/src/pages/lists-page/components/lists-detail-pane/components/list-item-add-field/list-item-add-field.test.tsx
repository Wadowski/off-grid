// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ListItemAddField } from "./list-item-add-field.js";

const field = () => screen.getByRole("textbox") as HTMLInputElement;

describe("ListItemAddField", () => {
  it("adds the item on Enter and clears the field", async () => {
    const onAdd = vi.fn(async () => true);
    render(<ListItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "  Eggs  " } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("  Eggs  ");
  });

  it("keeps the text when the add fails", async () => {
    const onAdd = vi.fn(async () => false);
    render(<ListItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "Eggs" } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(field().value).toBe("Eggs");
  });

  it("does not send an empty text", () => {
    const onAdd = vi.fn(async () => true);
    render(<ListItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "   " } });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("does not send a text longer than 500 characters", () => {
    const onAdd = vi.fn(async () => true);
    render(<ListItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "a".repeat(501) } });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onAdd).not.toHaveBeenCalled();
  });
});
