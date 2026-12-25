// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import type { PlannerItem } from "../../../../food/types.js";
import { AssigneeAvatars } from "./assignee-avatars.js";

const itemOf = (values: object) =>
  ({ scope: "family", everyone: false, assignees: [], ...values }) as unknown as PlannerItem;

describe("AssigneeAvatars", () => {
  afterEach(cleanup);

  it("says a private meal is only for the person", () => {
    render(<AssigneeAvatars item={itemOf({ scope: "personal" })} />);

    expect(screen.getByText("Only you")).toBeInTheDocument();
  });

  it("says when everyone eats and when no one is left", () => {
    render(<AssigneeAvatars item={itemOf({ everyone: true })} />);
    render(<AssigneeAvatars item={itemOf({})} />);

    expect(screen.getByText("Everyone")).toBeInTheDocument();
    expect(screen.getByText("No one")).toBeInTheDocument();
  });

  it("names each assigned person, also one without a name, without axe violations", async () => {
    const { container } = render(
      <AssigneeAvatars
        item={itemOf({
          assignees: [
            { userId: "a", displayName: "Anna Kowalski" },
            { userId: "b", displayName: null },
          ],
        })}
      />,
    );

    expect(screen.getByRole("img", { name: "Anna Kowalski" })).toHaveTextContent("AK");
    expect(screen.getByRole("img", { name: "Family member" })).toBeInTheDocument();
    const results = await axe.run(container, { rules: { "color-contrast": { enabled: false } } });
    expect(results.violations).toEqual([]);
  }, 30_000);
});
