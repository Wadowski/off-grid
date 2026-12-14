// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { eventsState, sessionOf } from "./factories/calendar-events.js";
import { bearer } from "./family-sessions.js";
import type { ScenarioWorld } from "./fixtures.js";
import { endpointNamed } from "./link-scenario.js";
import { webBaseUrl } from "./stack.js";
import { signInThroughUi, type WebAccount } from "./web-session.js";

const EVENT_PREFIX = "/calendar/event/";
export const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
export const PHONE_VIEWPORT = { width: 390, height: 844 };
export const LOAD_TIMEOUT_MS = 15_000;

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const accountOf = (world: ScenarioWorld, who: string): WebAccount => {
  if (who === "Anna") {
    const anna = world.people?.anna;
    expect(anna, "Anna must be signed in before this step").toBeDefined();
    return { email: anna?.email ?? "", password: anna?.password ?? "", displayName: "Anna" };
  }
  const account = eventsState(world).accounts?.[who];
  if (account === undefined) {
    throw new Error(`${who} must be a member of the family before this step`);
  }
  return account;
};

export const detailsOf = (page: Page): Locator =>
  page.getByTestId("event-details-modal").or(page.getByTestId("event-details-page"));

export const linksOf = (page: Page): Locator => page.getByTestId("event-links-section");

export const settleLinks = async (page: Page): Promise<void> => {
  await expect(page.getByTestId("event-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

export const settleLinkList = async (page: Page): Promise<void> => {
  await settleLinks(page);
  await expect(linksOf(page).getByTestId("entity-link-list")).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
};

const nextFrame = (page: Page): Promise<void> =>
  page.evaluate("new Promise((resolve) => requestAnimationFrame(() => resolve()))");

const RUNNING_FINITE_ANIMATIONS = `document.getAnimations().filter((animation) =>
  animation.playState !== "finished" &&
  animation.playState !== "idle" &&
  animation.effect?.getComputedTiming().iterations !== Infinity).length`;

export const settleMotion = async (page: Page): Promise<void> => {
  await nextFrame(page);
  await nextFrame(page);
  await expect
    .poll(() => page.evaluate(RUNNING_FINITE_ANIMATIONS), { timeout: LOAD_TIMEOUT_MS })
    .toBe(0);
};

export const settledLinksForCapture = async (page: Page): Promise<void> => {
  await settleLinks(page);
  await settleMotion(page);
};

export const settledLinkListForCapture = async (page: Page): Promise<void> => {
  await settleLinkList(page);
  await settleMotion(page);
};

export const goToDetails = async (
  page: Page,
  world: ScenarioWorld,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  const { entityId } = await endpointNamed(world, title);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${EVENT_PREFIX}${entityId}`);
  await expect(detailsOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await settleLinks(page);
};

export const openDetails = async (
  page: Page,
  world: ScenarioWorld,
  who: string,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, who));
  await goToDetails(page, world, title, viewport);
};

export const openEditForm = async (
  page: Page,
  world: ScenarioWorld,
  who: string,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await openDetails(page, world, who, title, viewport);
  await detailsOf(page).getByRole("button", { name: "Edit Event", exact: true }).click();
  await expect(newEventModalOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await settleLinks(page);
};

export const newEventModalOf = (page: Page): Locator => page.getByTestId("new-event-modal");

export const driveIdOf = async (world: ScenarioWorld, name: string): Promise<string> => {
  const session = await sessionOf(world, "Anna");
  const { entityId } = await endpointNamed(world, name);
  const response = await world.api.get(`/api/files/${entityId}`, {
    headers: bearer(session),
    failOnStatusCode: false,
  });
  expect(response.status(), `${name} could not be read`).toBe(200);
  return ((await response.json()) as { file: { driveId: string } }).file.driveId;
};

export const linkItemControl = (page: Page): Locator => page.getByTestId("event-links-add-file");

export const linkItemPicker = (page: Page): Locator => page.getByTestId("link-picker");

export const linkItemRowNamed = (page: Page, name: string): Locator =>
  linkItemPicker(page).getByRole("button", { name: new RegExp(`^${escapeRegExp(name)}`) });

export const linkItemRowOfDrive = (page: Page, driveId: string): Locator =>
  page.getByTestId(`link-picker-row-${driveId}`);
