// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { handleStreamFrame } from "./handle-stream-frame.js";
import type { NotificationStreamHandlers, SseFrame } from "./types.js";

const NOTICE_ID = "9d3c1f2e-7a6b-4c5d-8e9f-0a1b2c3d4e5f";

const noticeJson = JSON.stringify({
  id: NOTICE_ID,
  type: "password-changed",
  category: "account-security",
  data: {},
  createdAt: "2026-05-01T10:00:00.000Z",
  readAt: null,
});

const frame = (event: string, data: string | undefined): SseFrame => ({
  event,
  data,
  comments: [],
});

const handlersSpy = () => {
  const onNotification = vi.fn();
  const onSignal = vi.fn();
  const onReset = vi.fn();
  const onError = vi.fn();
  const handlers: NotificationStreamHandlers = { onNotification, onSignal, onReset, onError };
  return { handlers, onNotification, onSignal, onError };
};

describe("handleStreamFrame", () => {
  it("passes a shared-notes-changed signal to onSignal and keeps the last notice id", () => {
    const { handlers, onSignal, onNotification } = handlersSpy();
    const next = handleStreamFrame(
      frame("signal", '{"kind":"shared-notes-changed"}'),
      "previous-id",
      handlers,
    );
    expect(onSignal).toHaveBeenCalledWith({ kind: "shared-notes-changed" });
    expect(onNotification).not.toHaveBeenCalled();
    expect(next).toBe("previous-id");
  });

  it("ignores a signal of an unknown kind without an error", () => {
    const { handlers, onSignal, onError } = handlersSpy();
    handleStreamFrame(frame("signal", '{"kind":"something-new"}'), undefined, handlers);
    expect(onSignal).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it("ignores a signal whose data is not JSON", () => {
    const { handlers, onSignal } = handlersSpy();
    handleStreamFrame(frame("signal", "not json"), undefined, handlers);
    expect(onSignal).not.toHaveBeenCalled();
  });

  it("keeps notice frames unchanged and moves the last id to the notice", () => {
    const { handlers, onNotification, onSignal } = handlersSpy();
    const next = handleStreamFrame(frame("notification", noticeJson), undefined, handlers);
    expect(onNotification).toHaveBeenCalledTimes(1);
    expect(onSignal).not.toHaveBeenCalled();
    expect(next).toBe(NOTICE_ID);
  });

  it("does not call onSignal when the handler is not given", () => {
    const { onNotification } = handlersSpy();
    const handlers: NotificationStreamHandlers = {
      onNotification,
      onReset: vi.fn(),
      onError: vi.fn(),
    };
    expect(() =>
      handleStreamFrame(frame("signal", '{"kind":"shared-notes-changed"}'), undefined, handlers),
    ).not.toThrow();
  });
});
