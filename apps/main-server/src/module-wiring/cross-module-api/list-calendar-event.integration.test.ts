// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import { migrateDeploy } from "@offgrid/db";
import type { LinkPortOutcome } from "@offgrid/lists";
import { Pool } from "pg";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { startTestDatabase } from "../../../test/start-test-database.js";
import { RESET_SQL } from "../../../test/constants.js";
import type { TestDatabase } from "../../../test/types.js";
import { buildApp } from "../../http/build-app.js";
import {
  DEFAULT_FILES_MAX_UPLOAD_BYTES,
  DEFAULT_FILES_TRASH_RETENTION_DAYS,
  DEFAULT_LISTS_TRASH_RETENTION_DAYS,
  DEFAULT_NOTES_TRASH_RETENTION_DAYS,
} from "../../constants.js";
import { createRuntime } from "../../lifecycle/create-runtime.js";
import { modulesFor } from "../modules-for.js";
import { registerSubscribersAndCollectWorkers } from "../register-subscribers-and-collect-workers.js";
import { resolveRequestIdentity } from "../../request-identity/resolve-request-identity.js";
import type { ServerConfig, ServerRuntime } from "../../types.js";

const linkOverride = vi.hoisted(() => ({
  link: null as LinkPortOutcome | null,
  pauseImmediately: false,
}));

vi.mock("./link-list-port.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./link-list-port.js")>();
  return {
    linkListPort: async (...args: Parameters<typeof actual.linkListPort>) =>
      linkOverride.link ?? actual.linkListPort(...args),
  };
});

vi.mock("./pause-port.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./pause-port.js")>();
  return {
    pausePort: async (milliseconds: number) =>
      linkOverride.pauseImmediately ? undefined : actual.pausePort(milliseconds),
  };
});

const PASSWORD = "correct horse battery staple";
const ANNA = { displayName: "Anna", email: "anna@example.com", password: PASSWORD };
const TOM = { displayName: "Tom", email: "tom@example.com", password: PASSWORD };
const LIST_EVENT_RESET_SQL = `TRUNCATE calendar.calendar_event, calendar.calendar,
  lists.list, lists.family_membership, lists.family_member_role, lists.user_directory
  RESTART IDENTITY CASCADE`;

const timedEvent = (calendarId: string) => ({
  calendarId,
  isAllDay: false,
  startsAt: "2026-11-20T09:00:00.000Z",
  endsAt: "2026-11-20T10:00:00.000Z",
});

describe(
  "creating a calendar event from a shopping list on the real stack",
  { timeout: 120_000 },
  () => {
    let database: TestDatabase;
    let admin: Pool;
    let config: ServerConfig;
    let runtime: ServerRuntime;
    let app: FastifyInstance;

    beforeAll(async () => {
      database = await startTestDatabase();
      await migrateDeploy(database.migratorTarget);
      admin = new Pool({
        host: database.migratorTarget.host,
        port: database.migratorTarget.port,
        database: database.migratorTarget.database,
        user: database.migratorTarget.user,
        password: database.migratorTarget.password,
      });
      config = {
        http: { host: "127.0.0.1", port: 0 },
        database: database.connection,
        mail: { encryptionKey: Buffer.alloc(32, 7) },
        trustedProxies: [],
        corsOrigins: [],
        rateLimitPerMinute: 1000,
        outbox: { retentionDays: 7 },
        files: {
          directory: "/data/files",
          maxUploadBytes: DEFAULT_FILES_MAX_UPLOAD_BYTES,
          trashRetentionDays: DEFAULT_FILES_TRASH_RETENTION_DAYS,
        },
        lists: { trashRetentionDays: DEFAULT_LISTS_TRASH_RETENTION_DAYS },
        notes: { trashRetentionDays: DEFAULT_NOTES_TRASH_RETENTION_DAYS },
        logLevel: "error",
      };
    }, 120_000);

    afterAll(async () => {
      await admin?.end();
      await database?.stop();
    });

    beforeEach(async () => {
      await admin.query(RESET_SQL);
      await admin.query(LIST_EVENT_RESET_SQL);
      runtime = createRuntime(config);
      const modules = modulesFor(config);
      registerSubscribersAndCollectWorkers(modules, runtime);
      app = await buildApp({
        config,
        runtime,
        modules,
        identity: (request) => resolveRequestIdentity(runtime, request),
      });
      await runtime.eventBus.start();
      await register(ANNA);
      await register(TOM);
    });

    afterEach(async () => {
      linkOverride.link = null;
      linkOverride.pauseImmediately = false;
      await runtime.eventBus.stop();
      await app.close();
      await runtime.pool.end();
    });

    const register = async (account: typeof ANNA) => {
      const response = await app.inject({
        method: "POST",
        url: "/api/auth/register",
        payload: account,
      });
      if (response.statusCode !== 201) {
        throw new Error(`register failed: ${response.statusCode} ${response.body}`);
      }
    };

    const signIn = async (account: typeof ANNA): Promise<string> => {
      const response = await app.inject({
        method: "POST",
        url: "/api/auth/sign-in",
        payload: { email: account.email, password: account.password },
      });
      if (response.statusCode !== 200) {
        throw new Error(`sign-in failed: ${response.statusCode} ${response.body}`);
      }
      return response.json<{ accessToken: string }>().accessToken;
    };

    const bearer = (token: string) => ({ authorization: `Bearer ${token}` });

    const createShoppingList = async (token: string): Promise<string> => {
      const response = await app.inject({
        method: "POST",
        url: "/api/lists",
        headers: bearer(token),
        payload: { scope: "personal", title: "Groceries", listType: "shopping" },
      });
      if (response.statusCode !== 201) {
        throw new Error(`create list failed: ${response.statusCode} ${response.body}`);
      }
      return response.json<{ id: string }>().id;
    };

    const createCalendar = async (token: string): Promise<string> => {
      const response = await app.inject({
        method: "POST",
        url: "/api/calendars",
        headers: bearer(token),
        payload: { name: "Home", color: "blue" },
      });
      if (response.statusCode !== 201) {
        throw new Error(`create calendar failed: ${response.statusCode} ${response.body}`);
      }
      return response.json<{ id: string }>().id;
    };

    const countEvents = async (): Promise<number> => {
      const result = await admin.query<{ count: string }>(
        "SELECT count(*)::text AS count FROM calendar.calendar_event",
      );
      return Number(result.rows[0]?.count ?? "0");
    };

    const postListEvent = (token: string, listId: string, calendarId: string) =>
      app.inject({
        method: "POST",
        url: `/api/lists/${listId}/calendar-event`,
        headers: bearer(token),
        payload: timedEvent(calendarId),
      });

    it("creates the event and a link that both list and event read back", async () => {
      const anna = await signIn(ANNA);
      const listId = await createShoppingList(anna);
      const calendarId = await createCalendar(anna);

      const response = await postListEvent(anna, listId, calendarId);

      expect(response.statusCode).toBe(201);
      const { event, link } = response.json<{
        event: { id: string; title: string };
        link: { sourceId: string; targetId: string };
      }>();
      expect(event.title).toBe("Groceries");
      expect(link).toMatchObject({ sourceId: listId, targetId: event.id });

      const fromList = await app.inject({
        method: "GET",
        url: `/api/links?entityType=list&entityId=${listId}`,
        headers: bearer(anna),
      });
      expect(fromList.json<{ links: { targetId: string }[] }>().links).toEqual(
        expect.arrayContaining([expect.objectContaining({ targetId: event.id })]),
      );
      expect(await countEvents()).toBe(1);
    });

    it("answers 404 for a calendar the caller cannot see and creates no event", async () => {
      const anna = await signIn(ANNA);
      const tom = await signIn(TOM);
      const listId = await createShoppingList(tom);
      const annasCalendarId = await createCalendar(anna);

      const response = await postListEvent(tom, listId, annasCalendarId);

      expect(response.statusCode).toBe(404);
      expect(await countEvents()).toBe(0);
    });

    it.each([
      ["the link is refused", { outcome: "refused", status: 409 } as LinkPortOutcome, false],
      ["the link call fails", { outcome: "failed" } as LinkPortOutcome, false],
      [
        "the link is never visible within the wait",
        { outcome: "not-visible" } as LinkPortOutcome,
        true,
      ],
    ])("leaves no orphan event when %s", async (_kind, outcome, pauseImmediately) => {
      const anna = await signIn(ANNA);
      const listId = await createShoppingList(anna);
      const calendarId = await createCalendar(anna);
      linkOverride.link = outcome;
      linkOverride.pauseImmediately = pauseImmediately;

      const response = await postListEvent(anna, listId, calendarId);

      expect(response.statusCode).toBe(502);
      expect(response.json()).toMatchObject({ code: "LIST_EVENT_LINK_FAILED" });
      expect(await countEvents()).toBe(0);
    });
  },
);
