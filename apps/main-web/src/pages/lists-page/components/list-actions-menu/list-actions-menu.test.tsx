// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ListActionsMenu } from "./list-actions-menu.js";

beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

describe("ListActionsMenu", () => {
  afterEach(cleanup);

  it("offers to move the list to the trash from a menu", () => {
    const onTrash = vi.fn();
    render(<ListActionsMenu narrow={false} onTrash={onTrash} />);
    fireEvent.click(screen.getByRole("button", { name: "List actions" }));

    fireEvent.click(screen.getByTestId("list-action-trash"));

    expect(onTrash).toHaveBeenCalledTimes(1);
  });

  it("offers the same action in a sheet on a phone", () => {
    const onTrash = vi.fn();
    render(<ListActionsMenu narrow onTrash={onTrash} />);
    fireEvent.click(screen.getByRole("button", { name: "List actions" }));

    fireEvent.click(screen.getByTestId("list-action-trash"));

    expect(onTrash).toHaveBeenCalledTimes(1);
  });
});
