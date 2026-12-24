// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../../../api/web-api-client.js";
import { ListItemAddField } from "./list-item-add-field.js";

const field = () => screen.getByRole("combobox") as HTMLInputElement;

const renderField = (onAdd: (text: string) => Promise<boolean>) =>
  render(<ListItemAddField listId="l1" listType="shopping" onAdd={onAdd} />);

const SUGGESTIONS = [
  { text: "Oat milk", useCount: 4 },
  { text: "Oat bread", useCount: 1 },
];

const openSuggestions = async () => {
  fireEvent.change(field(), { target: { value: "oat" } });
  await screen.findAllByRole("option");
};

const press = (key: string) => fireEvent.keyDown(field(), { key });

describe("ListItemAddField", () => {
  beforeEach(() => {
    vi.spyOn(webListsClient, "listItemSuggestions").mockResolvedValue({
      items: SUGGESTIONS,
      nextCursor: null,
    });
    vi.spyOn(webListsClient, "listListMentionables").mockResolvedValue({
      users: [{ userId: "ben", displayName: "Ben" }] as never,
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("adds the item on Enter and clears the field", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "  Eggs  " } });
    fireEvent.keyDown(field(), { key: "Enter" });

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("  Eggs  ");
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

  it("does not send a text longer than 500 characters", () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "a".repeat(501) } });
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("is a combobox pointing at the highlighted first suggestion", async () => {
    renderField(vi.fn(async () => true));
    expect(field()).toHaveAttribute("aria-expanded", "false");

    await openSuggestions();

    const [first] = screen.getAllByRole("option");
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(field()).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(field()).toHaveAttribute("aria-activedescendant", first?.id);
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("listbox", { name: "From other Shopping lists" })).toBeVisible();
    expect(screen.getByText("2 suggestions available")).toBeInTheDocument();
  });

  it("adds the first suggestion on Enter and clears the field", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    press("Enter");

    await waitFor(() => expect(field().value).toBe(""));
    expect(onAdd).toHaveBeenCalledWith("Oat milk");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("adds another suggestion chosen with the arrow keys", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    press("ArrowUp");
    press("Enter");

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("Oat bread"));
  });

  it("adds a clicked suggestion", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    fireEvent.click(screen.getByText("4 uses"));

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("Oat milk"));
  });

  it("adds the typed text after Escape closed the suggestions", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    press("Escape");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(field().value).toBe("oat");
    press("Enter");

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("oat"));
  });

  it("clears the text on a second Escape", async () => {
    renderField(vi.fn(async () => true));
    await openSuggestions();

    press("Escape");
    press("Escape");

    expect(field().value).toBe("");
  });

  it("adds the typed text while the suggestions are still loading", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);

    fireEvent.change(field(), { target: { value: "oat" } });
    expect(screen.getByText("Looking for matches…")).toBeVisible();
    press("Enter");

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("oat"));
  });

  it("adds the typed text while older suggestions are shown", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    fireEvent.change(field(), { target: { value: "oats" } });
    expect(field()).not.toHaveAttribute("aria-activedescendant");
    press("Enter");

    await waitFor(() => expect(onAdd).toHaveBeenCalledWith("oats"));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("closes the suggestions when focus leaves the field", async () => {
    renderField(vi.fn(async () => true));
    field().focus();
    await openSuggestions();

    fireEvent.blur(field());

    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("adds a text once while its first add is still pending", async () => {
    const onAdd = vi.fn(() => new Promise<boolean>(() => undefined));
    renderField(onAdd);
    await openSuggestions();

    press("Enter");
    press("Enter");

    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("keeps the text typed while an add is pending", async () => {
    let finishAdd: (added: boolean) => void = () => undefined;
    renderField(
      () =>
        new Promise<boolean>((resolve) => {
          finishAdd = resolve;
        }),
    );
    fireEvent.change(field(), { target: { value: "Eggs" } });
    press("Enter");

    fireEvent.change(field(), { target: { value: "Flour" } });
    await act(async () => finishAdd(true));

    expect(field().value).toBe("Flour");
  });

  it("offers people instead of suggestions while an @ is being typed", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    fireEvent.change(field(), { target: { value: "oat @be" } });
    await screen.findByRole("listbox", { name: "People who can see this list" });
    expect(screen.queryByRole("listbox", { name: "From other Shopping lists" })).toBeNull();
    press("Enter");

    await waitFor(() => expect(field().value).toBe("oat @Ben "));
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("ignores Enter while a character is being composed", async () => {
    const onAdd = vi.fn(async () => true);
    renderField(onAdd);
    await openSuggestions();

    fireEvent.keyDown(field(), { key: "Enter", isComposing: true });

    expect(onAdd).not.toHaveBeenCalled();
  });
});
