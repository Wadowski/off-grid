// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Logger } from "@offgrid/observability";
import { describe, expect, it, vi } from "vitest";
import { LIST_EVENT_LINK_ATTEMPTS, LIST_EVENT_REMOVE_ATTEMPTS } from "../../constants.js";
import type {
  CalendarEventRecord,
  CreateEventPortOutcome,
  CreateListCalendarEventInput,
  CrossEntityLinkRecord,
  LinkPortOutcome,
  ListCalendarPorts,
  RemoveEventPortOutcome,
} from "../../types.js";
import { createEventAndLink } from "./create-event-and-link.js";

const LIST_ID = "9c1e4f2a-3b5d-4e6f-8a7b-1c2d3e4f5a6b";
const CALENDAR_ID = "3b6f0c52-9d1a-4e7b-8f2a-6c1d9e4b7a10";
const EVENT_ID = "7d8e9f00-1a2b-4c3d-9e4f-5a6b7c8d9e0f";
const LIST_TITLE = "Groceries";

const event = { id: EVENT_ID, title: LIST_TITLE } as unknown as CalendarEventRecord;
const link = { id: "link-1" } as unknown as CrossEntityLinkRecord;

const timedInput = {
  calendarId: CALENDAR_ID,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00Z",
  endsAt: "2026-11-20T10:00:00Z",
} as CreateListCalendarEventInput;

const logger = { error: vi.fn(), info: vi.fn(), warn: vi.fn(), debug: vi.fn(), child: vi.fn() };

const fakePorts = (overrides: {
  createEvent?: CreateEventPortOutcome;
  linkQueue?: readonly LinkPortOutcome[];
  removeQueue?: readonly RemoveEventPortOutcome[];
}) => {
  const linkQueue = [...(overrides.linkQueue ?? [{ outcome: "linked", link }])];
  const removeQueue = [...(overrides.removeQueue ?? [{ outcome: "removed" as const }])];
  const ports = {
    createEvent: vi.fn(async () => overrides.createEvent ?? { outcome: "created", event }),
    linkListToEvent: vi.fn(async () => linkQueue.shift() ?? { outcome: "failed" as const }),
    removeEvent: vi.fn(async () => removeQueue.shift() ?? { outcome: "failed" as const }),
    pause: vi.fn(async () => undefined),
  };
  return { ports, asPorts: ports as unknown as ListCalendarPorts };
};

const run = (asPorts: ListCalendarPorts, input = timedInput) =>
  createEventAndLink(asPorts, logger as unknown as Logger, LIST_ID, LIST_TITLE, input);

describe("createEventAndLink", () => {
  it("creates the event in the named calendar, then links it to the list", async () => {
    const { ports, asPorts } = fakePorts({});

    const outcome = await run(asPorts);

    expect(outcome).toEqual({ outcome: "created", event, link });
    expect(ports.createEvent).toHaveBeenCalledWith(CALENDAR_ID, {
      isAllDay: false,
      startsAt: "2026-11-20T09:00:00Z",
      endsAt: "2026-11-20T10:00:00Z",
      title: LIST_TITLE,
    });
    expect(ports.linkListToEvent).toHaveBeenCalledWith(LIST_ID, EVENT_ID);
    expect(ports.removeEvent).not.toHaveBeenCalled();
  });

  it("keeps the title the caller gives", async () => {
    const { ports, asPorts } = fakePorts({});

    await run(asPorts, { ...timedInput, title: "Weekly shop" });

    expect(ports.createEvent).toHaveBeenCalledWith(
      CALENDAR_ID,
      expect.objectContaining({ title: "Weekly shop" }),
    );
  });

  it("answers not-found and creates nothing when the calendar is not visible", async () => {
    const { ports, asPorts } = fakePorts({ createEvent: { outcome: "not-found" } });

    expect(await run(asPorts)).toEqual({ outcome: "not-found" });
    expect(ports.linkListToEvent).not.toHaveBeenCalled();
    expect(ports.removeEvent).not.toHaveBeenCalled();
  });

  it("answers forbidden when the calendar refuses the event", async () => {
    const { ports, asPorts } = fakePorts({ createEvent: { outcome: "forbidden" } });

    expect(await run(asPorts)).toEqual({ outcome: "forbidden" });
    expect(ports.linkListToEvent).not.toHaveBeenCalled();
  });

  it("answers invalid when the calendar rejects the body", async () => {
    const { asPorts } = fakePorts({ createEvent: { outcome: "invalid" } });

    expect(await run(asPorts)).toEqual({ outcome: "invalid" });
  });

  it("retries a link that is not visible yet and then links", async () => {
    const { ports, asPorts } = fakePorts({
      linkQueue: [
        { outcome: "not-visible" },
        { outcome: "not-visible" },
        { outcome: "linked", link },
      ],
    });

    expect(await run(asPorts)).toEqual({ outcome: "created", event, link });
    expect(ports.linkListToEvent).toHaveBeenCalledTimes(3);
    expect(ports.pause).toHaveBeenCalledTimes(2);
    expect(ports.removeEvent).not.toHaveBeenCalled();
  });

  it("removes the event when the link is still not visible after the last attempt", async () => {
    const { ports, asPorts } = fakePorts({
      linkQueue: Array.from({ length: LIST_EVENT_LINK_ATTEMPTS }, () => ({
        outcome: "not-visible" as const,
      })),
    });

    expect(await run(asPorts)).toEqual({ outcome: "link-failed" });
    expect(ports.linkListToEvent).toHaveBeenCalledTimes(LIST_EVENT_LINK_ATTEMPTS);
    expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("removes the event and answers forbidden when the link is refused with 403", async () => {
    const { ports, asPorts } = fakePorts({
      linkQueue: [{ outcome: "refused", status: 403 }],
    });

    expect(await run(asPorts)).toEqual({ outcome: "forbidden" });
    expect(ports.linkListToEvent).toHaveBeenCalledTimes(1);
    expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it.each([409, 422])(
    "removes the event and answers link-failed when the link is refused with %i",
    async (status) => {
      const { ports, asPorts } = fakePorts({ linkQueue: [{ outcome: "refused", status }] });

      expect(await run(asPorts)).toEqual({ outcome: "link-failed" });
      expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
    },
  );

  it("removes the event and answers link-failed when the link fails", async () => {
    const { ports, asPorts } = fakePorts({ linkQueue: [{ outcome: "failed" }] });

    expect(await run(asPorts)).toEqual({ outcome: "link-failed" });
    expect(ports.removeEvent).toHaveBeenCalledWith(EVENT_ID);
  });

  it("retries the removal up to the attempt limit and then logs ids only", async () => {
    const { ports, asPorts } = fakePorts({
      linkQueue: [{ outcome: "failed" }],
      removeQueue: Array.from({ length: LIST_EVENT_REMOVE_ATTEMPTS }, () => ({
        outcome: "failed" as const,
      })),
    });

    expect(await run(asPorts)).toEqual({ outcome: "link-failed" });
    expect(ports.removeEvent).toHaveBeenCalledTimes(LIST_EVENT_REMOVE_ATTEMPTS);
    expect(logger.error).toHaveBeenCalledWith(expect.any(String), {
      eventId: EVENT_ID,
      attempts: LIST_EVENT_REMOVE_ATTEMPTS,
    });
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain(LIST_TITLE);
  });

  it("succeeds on a removal retry without logging", async () => {
    const { ports, asPorts } = fakePorts({
      linkQueue: [{ outcome: "failed" }],
      removeQueue: [{ outcome: "failed" }, { outcome: "removed" }],
    });
    logger.error.mockClear();

    expect(await run(asPorts)).toEqual({ outcome: "link-failed" });
    expect(ports.removeEvent).toHaveBeenCalledTimes(2);
    expect(logger.error).not.toHaveBeenCalled();
  });
});
