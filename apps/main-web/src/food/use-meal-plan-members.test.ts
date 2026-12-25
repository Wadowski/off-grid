// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useMealPlanMembers } from "./use-meal-plan-members.js";

const mocks = vi.hoisted(() => ({ listMealPlanAccess: vi.fn() }));

vi.mock("./food-api.js", () => ({ listMealPlanAccess: mocks.listMealPlanAccess }));

const member = { userId: "me", displayName: "Anna", access: "edit" };

describe("useMealPlanMembers", () => {
  afterEach(() => vi.resetAllMocks());

  it("asks for nothing without a family", () => {
    renderHook(() => useMealPlanMembers(null));

    expect(mocks.listMealPlanAccess).not.toHaveBeenCalled();
  });

  it("loads the members of the family", async () => {
    mocks.listMealPlanAccess.mockResolvedValue({ members: [member] });

    const { result } = renderHook(() => useMealPlanMembers("family"));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.members).toEqual([member]);
  });

  it("reports a failure and loads again on request", async () => {
    mocks.listMealPlanAccess.mockRejectedValueOnce(new Error("refused"));
    mocks.listMealPlanAccess.mockResolvedValue({ members: [member] });
    const { result } = renderHook(() => useMealPlanMembers("family"));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.reload());

    expect(result.current.members).toEqual([member]);
  });
});
