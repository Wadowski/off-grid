// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useListEventCreation } from "./use-list-event-creation.js";

const renderCreation = () =>
  renderHook(({ listId }) => useListEventCreation(listId), { initialProps: { listId: "l1" } });

describe("useListEventCreation", () => {
  it("is creating between start and stop, and forgets that it was preparing", () => {
    const { result } = renderCreation();

    act(() => result.current.start());
    act(() => result.current.setIsPreparing(true));
    expect(result.current).toMatchObject({ isCreating: true, isPreparing: true });

    act(() => result.current.stop());
    expect(result.current).toMatchObject({ isCreating: false, isPreparing: false });

    act(() => result.current.start());
    expect(result.current.isPreparing).toBe(false);
  });

  it("keeps creating to the list it was started on", () => {
    const { result, rerender } = renderCreation();
    act(() => result.current.start());

    rerender({ listId: "l2" });

    expect(result.current.isCreating).toBe(false);
  });

  it("keeps a calendar problem for its list until the next start", () => {
    const { result, rerender } = renderCreation();
    act(() => result.current.reportCalendarProblem("none-offered"));

    rerender({ listId: "l2" });
    expect(result.current.calendarProblem).toBeNull();
    rerender({ listId: "l1" });
    expect(result.current.calendarProblem).toBe("none-offered");

    act(() => result.current.start());
    expect(result.current.calendarProblem).toBeNull();
  });
});
