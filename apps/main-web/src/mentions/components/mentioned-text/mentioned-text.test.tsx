// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MentionedText } from "./mentioned-text.js";

describe("MentionedText", () => {
  it("shows a stored mention as a name chip and keeps the rest of the text", () => {
    const { container } = render(
      <MentionedText text="Ask @Ben about milk" mentions={[{ displayName: "Ben" }]} />,
    );

    expect(screen.getByTestId("mention-chip")).toHaveTextContent("@Ben");
    expect(container).toHaveTextContent("Ask @Ben about milk");
  });

  it("leaves a name that was not stored as plain text", () => {
    const { container } = render(<MentionedText text="Ask @Cara" mentions={[]} />);

    expect(screen.queryByTestId("mention-chip")).toBeNull();
    expect(container).toHaveTextContent("Ask @Cara");
  });
});
