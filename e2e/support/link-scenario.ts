// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIResponse } from "@playwright/test";
import { crossEntityLinkListSchema, crossEntityLinkSchema } from "@offgrid/contracts";
import { eventually } from "./eventually.js";
import { bearer } from "./family-sessions.js";
import {
  createCalendarNamed,
  createTimedEvent,
  eventsState,
  familyIdNamed,
  sessionOf,
} from "./factories/calendar-events.js";
import type { CalendarRecord } from "./factories/calendar-events.js";
import { findItemAcrossDrives } from "./factories/files.js";
import type { Session } from "./factories/instance-admin.js";
import { expect, type ScenarioWorld } from "./fixtures.js";
import type { LinkScenario, LinkEndpointRef } from "./types.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "./timing.js";

export const LINKS = "/api/links";
const FAMILY_HEADER = "x-offgrid-family-id";
const DAYS_AHEAD = 30;
const HOUR_MS = 3_600_000;

const eventStart = (): Date => {
  const start = new Date(Date.now() + DAYS_AHEAD * 24 * HOUR_MS);
  start.setUTCMinutes(0, 0, 0);
  return start;
};

const scenarios = new WeakMap<ScenarioWorld, LinkScenario>();

export const linkScenario = (world: ScenarioWorld): LinkScenario => {
  let found = scenarios.get(world);
  if (found === undefined) {
    found = { links: [], familyOfEntity: new Map() };
    scenarios.set(world, found);
  }
  return found;
};

export const recordResponse = async (
  world: ScenarioWorld,
  response: APIResponse,
): Promise<void> => {
  const body: unknown = await response.json().catch(() => undefined);
  world.response = { status: response.status(), body };
};

export const recordFile = (
  world: ScenarioWorld,
  name: string,
  fileId: string,
  familyName: string | undefined,
): void => {
  const files = world.files ?? { drives: {}, personalDriveIds: {}, familyDriveIds: {} };
  world.files = { ...files, fileIds: { ...files.fileIds, [name]: fileId } };
  const scenario = linkScenario(world);
  if (familyName !== undefined) {
    scenario.familyOfEntity.set(fileId, familyName);
  }
};

const eventIdNamed = (world: ScenarioWorld, title: string): string | undefined =>
  eventsState(world)
    .events.filter((event) => event.title === title)
    .at(-1)?.id;

export const endpointNamed = async (
  world: ScenarioWorld,
  title: string,
): Promise<LinkEndpointRef> => {
  const noteId = world.notes?.notes[title]?.id;
  if (noteId !== undefined) {
    return { entityType: "note", entityId: noteId };
  }
  const listId = world.lists?.lists[title]?.id;
  if (listId !== undefined) {
    return { entityType: "list", entityId: listId };
  }
  const eventId = eventIdNamed(world, title);
  if (eventId !== undefined) {
    return { entityType: "calendar-event", entityId: eventId };
  }
  const recordedFileId = world.files?.fileIds?.[title];
  if (recordedFileId !== undefined) {
    return { entityType: "file", entityId: recordedFileId };
  }
  const item = await findItemAcrossDrives(world.api, await sessionOf(world, "Anna"), title);
  recordFile(world, title, item.id, undefined);
  return { entityType: "file", entityId: item.id };
};

const firstFamilyOf = (world: ScenarioWorld, who: string): string | undefined =>
  Object.entries(eventsState(world).members).find(([, names]) => names.includes(who))?.[0];

export const familyHeader = (
  world: ScenarioWorld,
  who: string,
  family: string | undefined,
): Record<string, string> => {
  const isMember = family !== undefined && eventsState(world).members[family]?.includes(who);
  return isMember === true && family !== undefined
    ? { [FAMILY_HEADER]: familyIdNamed(world, family) }
    : {};
};

const noteTargetFamily = (
  world: ScenarioWorld,
  who: string,
  source: LinkEndpointRef,
  target: LinkEndpointRef,
): string | undefined =>
  source.entityType === "note" || source.entityType === "list"
    ? (linkScenario(world).familyOfEntity.get(target.entityId) ?? firstFamilyOf(world, who))
    : undefined;

const familyForNewLink = (
  world: ScenarioWorld,
  who: string,
  source: LinkEndpointRef,
  target: LinkEndpointRef,
): string | undefined => {
  const scenario = linkScenario(world);
  const involvesFile = source.entityType === "file" || target.entityType === "file";
  if (!involvesFile) {
    return (
      scenario.familyOfEntity.get(source.entityId) ?? noteTargetFamily(world, who, source, target)
    );
  }
  return (
    scenario.familyOfEntity.get(source.entityId) ??
    scenario.familyOfEntity.get(target.entityId) ??
    firstFamilyOf(world, who)
  );
};

export const familyHeaderFor = (
  world: ScenarioWorld,
  who: string,
  entity: LinkEndpointRef,
): Record<string, string> => familyHeader(world, who, familyForList(world, entity));

const familyForList = (world: ScenarioWorld, entity: LinkEndpointRef): string | undefined => {
  const scenario = linkScenario(world);
  return (
    scenario.familyOfEntity.get(entity.entityId) ??
    scenario.links.find(
      (link) =>
        (link.hasFile || entity.entityType === "list") &&
        (link.sourceId === entity.entityId || link.targetId === entity.entityId),
    )?.familyName
  );
};

const linkBody = (source: LinkEndpointRef, target: LinkEndpointRef) => ({
  sourceType: source.entityType,
  sourceId: source.entityId,
  targetType: target.entityType,
  targetId: target.entityId,
});

const postLink = async (
  world: ScenarioWorld,
  who: string,
  session: Session,
  source: LinkEndpointRef,
  target: LinkEndpointRef,
): Promise<APIResponse> =>
  world.api.post(LINKS, {
    headers: {
      ...bearer(session),
      ...familyHeader(world, who, familyForNewLink(world, who, source, target)),
    },
    data: linkBody(source, target),
    failOnStatusCode: false,
  });

export const linkSettled = async (
  world: ScenarioWorld,
  who: string,
  sourceTitle: string,
  targetTitle: string,
): Promise<void> => {
  const session = await sessionOf(world, who);
  const source = await endpointNamed(world, sourceTitle);
  const target = await endpointNamed(world, targetTitle);
  let response: APIResponse | undefined;
  await eventually(
    async () => {
      response = await postLink(world, who, session, source, target);
      expect(response.status(), `${who} could not link "${sourceTitle}" to "${targetTitle}"`).toBe(
        201,
      );
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
  const created = crossEntityLinkSchema.parse(await response?.json());
  linkScenario(world).links.push({
    id: created.id,
    sourceId: source.entityId,
    targetId: target.entityId,
    hasFile: source.entityType === "file" || target.entityType === "file",
    familyName: familyForNewLink(world, who, source, target),
  });
  await recordResponse(world, response as APIResponse);
};

export const attemptLink = async (
  world: ScenarioWorld,
  who: string,
  sourceTitle: string,
  targetTitle: string,
): Promise<void> => {
  const session = await sessionOf(world, who);
  const source = await endpointNamed(world, sourceTitle);
  const target = await endpointNamed(world, targetTitle);
  await recordResponse(world, await postLink(world, who, session, source, target));
};

export const listLinks = async (
  world: ScenarioWorld,
  who: string,
  entityTitle: string,
): Promise<APIResponse> => {
  const session = await sessionOf(world, who);
  const entity = await endpointNamed(world, entityTitle);
  return world.api.get(`${LINKS}?entityType=${entity.entityType}&entityId=${entity.entityId}`, {
    headers: { ...bearer(session), ...familyHeader(world, who, familyForList(world, entity)) },
    failOnStatusCode: false,
  });
};

export const titlesVisibleIn = async (
  world: ScenarioWorld,
  who: string,
  entityTitle: string,
): Promise<string[] | null> => {
  const response = await listLinks(world, who, entityTitle);
  if (response.status() === 404) {
    return null;
  }
  expect(response.status(), `${who} could not list the links of "${entityTitle}"`).toBe(200);
  return crossEntityLinkListSchema.parse(await response.json()).links.map((link) => link.title);
};

export const expectNoLinks = (titles: string[] | null): void => {
  if (titles !== null) {
    expect(titles).toEqual([]);
  }
};

export const familyCalendarOf = async (
  world: ScenarioWorld,
  family: string,
): Promise<CalendarRecord> => {
  const state = eventsState(world);
  const name = `${family} calendar`;
  const existing = state.calendars.find((calendar) => calendar.name === name);
  if (existing !== undefined) {
    return existing;
  }
  const admin = await sessionOf(world, `${family} admin`);
  const created = await eventually(
    () =>
      createCalendarNamed(world.api, admin, {
        name,
        familyId: familyIdNamed(world, family),
      }),
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
  const record: CalendarRecord = { name, id: created.id, familyName: family };
  state.calendars.push(record);
  return record;
};

export const personalCalendarOf = async (
  world: ScenarioWorld,
  who: string,
): Promise<CalendarRecord> => {
  const state = eventsState(world);
  const name = `${who} calendar`;
  const existing = state.calendars.find(
    (calendar) => calendar.name === name && calendar.owner === who,
  );
  if (existing !== undefined) {
    return existing;
  }
  const session = await sessionOf(world, who);
  const created = await createCalendarNamed(world.api, session, { name });
  const record: CalendarRecord = { name, id: created.id, owner: who };
  state.calendars.push(record);
  return record;
};

const createEventIn = async (
  world: ScenarioWorld,
  creator: string,
  calendar: CalendarRecord,
  title: string,
  family?: string,
): Promise<string> => {
  const session = await sessionOf(world, creator);
  let createdId = "";
  await eventually(
    async () => {
      const response = await createTimedEvent(world.api, session, calendar.id, {
        title,
        startsAt: eventStart().toISOString(),
        endsAt: new Date(eventStart().getTime() + HOUR_MS).toISOString(),
      });
      expect(response.status(), `${creator} could not create "${title}"`).toBe(201);
      createdId = ((await response.json()) as { id: string }).id;
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
  eventsState(world).events.push({ id: createdId, title, creator });
  if (family !== undefined) {
    linkScenario(world).familyOfEntity.set(createdId, family);
  }
  await eventually(
    async () => {
      const response = await listLinks(world, creator, title);
      expect(response.status(), `"${title}" is not visible to ${creator} yet`).toBe(200);
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: MEMBER_READY_INTERVAL_MS },
  );
  return createdId;
};

export const ownEventOf = async (
  world: ScenarioWorld,
  who: string,
  title: string,
): Promise<void> => {
  const exists = eventsState(world).events.some(
    (event) => event.title === title && event.creator === who,
  );
  if (exists) {
    return;
  }
  const calendar = await personalCalendarOf(world, who);
  await createEventIn(world, who, calendar, title);
};

export const familyEventOf = async (
  world: ScenarioWorld,
  creator: string,
  family: string,
  title: string,
): Promise<void> => {
  const calendar = await familyCalendarOf(world, family);
  await createEventIn(world, creator, calendar, title, family);
};
