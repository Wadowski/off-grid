// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../../../../../api/web-api-client.js";
import { ListItemTextEditor } from "./list-item-text-editor.js";

const field = () => screen.getByRole("combobox", { name: "Item text" }) as HTMLInputElement;

const renderEditor = () => {
  const onSave = vi.fn();
  const onCancel = vi.fn();
  const view = render(
    <ListItemTextEditor
      listId="l1"
      placement="desktop"
      initialText="Call"
      onSave={onSave}
      onCancel={onCancel}
    />,
  );
  return { ...view, onSave, onCancel };
};

const openPicker = async () => {
  await waitFor(() => expect(webListsClient.listListMentionables).toHaveBeenCalled());
  fireEvent.change(field(), { target: { value: "Call @be" } });
  fireEvent.keyUp(field(), { key: "e" });
  await screen.findByRole("option");
};

describe("ListItemTextEditor", () => {
  beforeEach(() => {
    vi.spyOn(webListsClient, "listListMentionables").mockResolvedValue({
      users: [{ userId: "ben", displayName: "Ben" }] as never,
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("writes the picked name on Enter and saves only on the next Enter", async () => {
    const { onSave } = renderEditor();
    await openPicker();

    fireEvent.keyDown(field(), { key: "Enter" });
    await waitFor(() => expect(field().value).toBe("Call @Ben "));
    expect(onSave).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Enter" });

    expect(onSave).toHaveBeenCalledWith("Call @Ben ");
  });

  it("closes the picker on Escape and cancels only on the next Escape", async () => {
    const { onCancel } = renderEditor();
    await openPicker();

    fireEvent.keyDown(field(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.keyDown(field(), { key: "Escape" });

    expect(onCancel).toHaveBeenCalled();
  });

  it("has no axe violations with the picker open", async () => {
    const { container } = renderEditor();
    await openPicker();

    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });

    expect(results.violations).toEqual([]);
  });
});
