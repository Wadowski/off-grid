// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { useMentionInput } from "./use-mention-input.js";

const BEN = { userId: "ben", displayName: "Ben" };
const mentionables = { status: "ready" as const, people: [BEN], refreshIfStale: vi.fn() };

const Subject = () => {
  const [value, setValue] = useState("");
  const mention = useMentionInput({ value, onChange: setValue, mentionables });
  return (
    <>
      <input {...mention.inputProps} value={value} onKeyDown={mention.handleKeyDown} />
      <span data-testid="open">{String(mention.isOpen)}</span>
      <button type="button" onClick={() => mention.picker.onPick(0)}>
        pick
      </button>
    </>
  );
};

const input = () => screen.getByRole("combobox") as HTMLInputElement;

const type = (value: string) => fireEvent.change(input(), { target: { value } });

describe("useMentionInput", () => {
  it("opens for an @ and puts the caret after the picked name", async () => {
    render(<Subject />);

    type("Hi @");
    expect(screen.getByTestId("open")).toHaveTextContent("true");
    fireEvent.click(screen.getByText("pick"));

    await waitFor(() => expect(input().value).toBe("Hi @Ben "));
    expect(input().selectionStart).toBe("Hi @Ben ".length);
    expect(input()).toHaveFocus();
  });

  it("closes when the field loses focus", () => {
    render(<Subject />);
    type("@");

    fireEvent.blur(input());

    expect(screen.getByTestId("open")).toHaveTextContent("false");
  });
});
