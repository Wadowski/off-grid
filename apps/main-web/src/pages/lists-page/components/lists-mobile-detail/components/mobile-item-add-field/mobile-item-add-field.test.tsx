// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MobileItemAddField } from "./mobile-item-add-field.js";

const field = () => screen.getByRole("textbox", { name: "Add an item" }) as HTMLInputElement;

describe("MobileItemAddField", () => {
  it("adds the item on Enter and clears the field", async () => {
    const onAdd = vi.fn(async () => true);
    render(<MobileItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "Eggs" } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("Eggs");
  });

  it("keeps the text when the add fails", async () => {
    const onAdd = vi.fn(async () => false);
    render(<MobileItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "Eggs" } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(field().value).toBe("Eggs");
  });

  it("does not send an empty text", () => {
    const onAdd = vi.fn(async () => true);
    render(<MobileItemAddField onAdd={onAdd} />);

    fireEvent.change(field(), { target: { value: "   " } });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onAdd).not.toHaveBeenCalled();
  });
});
