// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FileLinksEmpty } from "./file-links-empty.js";

describe("FileLinksEmpty", () => {
  afterEach(() => {
    cleanup();
  });

  it("tells the person there are no links yet", () => {
    render(<FileLinksEmpty />);

    expect(screen.getByTestId("file-links-empty")).toHaveTextContent("No linked items yet");
  });

  it("shows what it is given below the message", () => {
    render(
      <FileLinksEmpty>
        <button type="button">Add</button>
      </FileLinksEmpty>,
    );

    expect(screen.getByTestId("file-links-empty")).toContainElement(
      screen.getByRole("button", { name: "Add" }),
    );
  });
});
