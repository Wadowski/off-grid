// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { DragEvent } from "react";
import { isDragFromDialog } from "./is-drag-from-dialog.js";

const eventFrom = (target: EventTarget) => ({ target }) as unknown as DragEvent<HTMLElement>;

describe("isDragFromDialog", () => {
  it("is true for a drag over an element inside a dialog", () => {
    const dialog = document.createElement("dialog");
    const child = document.createElement("p");
    dialog.append(child);

    expect(isDragFromDialog(eventFrom(child))).toBe(true);
  });

  it("is false for a drag over an element outside any dialog", () => {
    const element = document.createElement("p");

    expect(isDragFromDialog(eventFrom(element))).toBe(false);
  });
});
