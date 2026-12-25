// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../../../api/web-api-client.js";
import { MobileItemAddField } from "./mobile-item-add-field.js";

const field = () => screen.getByRole("combobox", { name: "Add an item" }) as HTMLInputElement;

const renderField = (onAdd: (text: string) => Promise<boolean>) =>
  render(<MobileItemAddField listId="l1" listType="general" onAdd={onAdd} />);

describe("MobileItemAddField", () => {
  beforeEach(() => {
    vi.spyOn(webListsClient, "listItemSuggestions").mockResolvedValue({
      items: [{ text: "Oat milk", useCount: 1 }],
      nextCursor: null,
    });
    vi.spyOn(webListsClient, "listListMentionables").mockResolvedValue({ users: [] });
  });

  afterEach(() => vi.restoreAllMocks());

  it("adds the item on Enter and clears the field", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "Eggs" } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("Eggs");
  });

  it("keeps the text when the add fails", async () => {
    const onAdd = vi.fn(async () => false);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "Eggs" } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(onAdd).toHaveBeenCalledTimes(1));
    expect(field().value).toBe("Eggs");
  });

  it("does not send an empty text", () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "   " } });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("adds exactly the typed text with the button under the suggestions", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    fireEvent.change(field(), { target: { value: "oat" } });
    await screen.findByRole("option");

    fireEvent.click(screen.getByRole("button", { name: "Add “oat”" }));

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("oat");
    expect(field()).toHaveFocus();
  });

  it("shows no keyboard hints", async () => {
    renderField(vi.fn(async () => true));
    fireEvent.change(field(), { target: { value: "oat" } });
    await screen.findByRole("option");

    expect(screen.queryByText("Esc")).toBeNull();
    expect(screen.getByText("From other General lists")).toBeVisible();
  });
});
