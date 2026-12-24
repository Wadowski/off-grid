// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { jsonResponse } from "../test-support/json-response.js";
import { useCalendarView } from "./use-calendar-view.js";

const EMPTY_AGENDA = {
  view: "agenda",
  startDate: "2025-10-20",
  endDate: "2025-10-26",
  days: [{ date: "2025-10-23", events: [] }],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useCalendarView", () => {
  it("loads the days of the view and asks for the agenda from the selected day", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () =>
      jsonResponse({ status: 200, body: EMPTY_AGENDA }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useCalendarView("agenda", "2025-10-23"));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.days).toEqual(EMPTY_AGENDA.days);
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain(
      "/calendar/views/agenda?date=2025-10-23",
    );
  });

  it("reports failure when the view cannot be loaded", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } })),
    );

    const { result } = renderHook(() => useCalendarView("week", "2025-10-23"));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.days).toEqual([]);
  });

  it("loads again when the date changes", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () =>
      jsonResponse({ status: 200, body: EMPTY_AGENDA }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ date }: { date: string }) => useCalendarView("day", date),
      { initialProps: { date: "2025-10-23" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ date: "2025-10-24" });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(String(fetchMock.mock.calls[1]?.[0])).toContain("date=2025-10-24");
  });

  it("retries the same request after a failure", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } }),
      )
      .mockResolvedValueOnce(jsonResponse({ status: 200, body: EMPTY_AGENDA }));
    vi.stubGlobal("fetch", fetchMock);

    const { result } = renderHook(() => useCalendarView("agenda", "2025-10-23"));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    act(() => result.current.retry());

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.days).toEqual(EMPTY_AGENDA.days);
  });

  it("keeps the previous days and the ready status while the next date loads", async () => {
    const nextDay = {
      ...EMPTY_AGENDA,
      days: [{ date: "2025-10-24", events: [] }],
    };
    const pending: Array<(response: Response) => void> = [];
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValueOnce(jsonResponse({ status: 200, body: EMPTY_AGENDA }))
      .mockImplementationOnce(() => new Promise((resolve) => pending.push(resolve)));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ date }: { date: string }) => useCalendarView("day", date),
      { initialProps: { date: "2025-10-23" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ date: "2025-10-24" });

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(result.current.status).toBe("ready");
    expect(result.current.days).toEqual(EMPTY_AGENDA.days);

    act(() => pending[0]?.(jsonResponse({ status: 200, body: nextDay })));

    await waitFor(() => expect(result.current.days).toEqual(nextDay.days));
    expect(result.current.status).toBe("ready");
  });

  it("shows the loading state and clears the days when the view changes", async () => {
    const pending: Array<(response: Response) => void> = [];
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValueOnce(jsonResponse({ status: 200, body: EMPTY_AGENDA }))
      .mockImplementationOnce(() => new Promise((resolve) => pending.push(resolve)));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ view }: { view: "day" | "week" }) => useCalendarView(view, "2025-10-23"),
      { initialProps: { view: "day" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ view: "week" });

    await waitFor(() => expect(result.current.status).toBe("loading"));
    expect(result.current.days).toEqual([]);
  });

  it("reports failure when the next date cannot be loaded", async () => {
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValueOnce(jsonResponse({ status: 200, body: EMPTY_AGENDA }))
      .mockResolvedValueOnce(
        jsonResponse({ status: 500, body: { code: "INTERNAL", message: "boom" } }),
      );
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ date }: { date: string }) => useCalendarView("day", date),
      { initialProps: { date: "2025-10-23" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ date: "2025-10-24" });

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.days).toEqual([]);
  });

  it("ignores a slower earlier response after the date moved on", async () => {
    const earlier = { ...EMPTY_AGENDA, days: [{ date: "2025-10-24", events: [] }] };
    const latest = { ...EMPTY_AGENDA, days: [{ date: "2025-10-25", events: [] }] };
    const pending: Array<(response: Response) => void> = [];
    const fetchMock = vi
      .fn<(url: string) => Promise<Response>>()
      .mockResolvedValueOnce(jsonResponse({ status: 200, body: EMPTY_AGENDA }))
      .mockImplementation(() => new Promise((resolve) => pending.push(resolve)));
    vi.stubGlobal("fetch", fetchMock);

    const { result, rerender } = renderHook(
      ({ date }: { date: string }) => useCalendarView("day", date),
      { initialProps: { date: "2025-10-23" } },
    );
    await waitFor(() => expect(result.current.status).toBe("ready"));
    rerender({ date: "2025-10-24" });
    rerender({ date: "2025-10-25" });
    await waitFor(() => expect(pending).toHaveLength(2));

    act(() => pending[1]?.(jsonResponse({ status: 200, body: latest })));
    await waitFor(() => expect(result.current.days).toEqual(latest.days));
    act(() => pending[0]?.(jsonResponse({ status: 200, body: earlier })));

    expect(result.current.days).toEqual(latest.days);
  });
});
