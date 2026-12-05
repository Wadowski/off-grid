// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { eventsState } from "../support/factories/calendar-events.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { endpointNamed } from "../support/link-scenario.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";
import { signInThroughUi, type WebAccount } from "../support/web-session.js";

const { When, Then } = createBdd(test);

const FEATURE = "calendar-event-links-ui";
const EVENT_PREFIX = "/calendar/event/";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 390, height: 844 };
const LOAD_TIMEOUT_MS = 15_000;

const accountOf = (world: ScenarioWorld, who: string): WebAccount => {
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

const detailsOf = (page: Page): Locator =>
  page.getByTestId("event-details-modal").or(page.getByTestId("event-details-page"));

const linksOf = (page: Page): Locator => page.getByTestId("event-links-section");

const settleLinks = async (page: Page): Promise<void> => {
  await expect(page.getByTestId("event-links-skeleton")).toHaveCount(0, {
    timeout: LOAD_TIMEOUT_MS,
  });
};

const settleLinkList = async (page: Page): Promise<void> => {
  await settleLinks(page);
  await expect(linksOf(page).getByTestId("entity-link-list")).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
};

const openDetails = async (
  page: Page,
  world: ScenarioWorld,
  who: string,
  title: string,
  viewport: { width: number; height: number },
): Promise<void> => {
  await signInThroughUi(page, accountOf(world, who));
  const { entityId } = await endpointNamed(world, title);
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${EVENT_PREFIX}${entityId}`);
  await expect(detailsOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await settleLinks(page);
};

When(
  /^(Anna|Ben) opens the event "([^"]*)" in the details on a desktop$/,
  async ({ page, world }, who: string, title: string) => {
    await openDetails(page, world, who, title, DESKTOP_VIEWPORT);
    await captureScreen(page, `${who} linked items ${title}`, FEATURE, () => settleLinks(page));
  },
);

When(
  /^Anna opens the event "([^"]*)" in the details on a phone$/,
  async ({ page, world }, title: string) => {
    await openDetails(page, world, "Anna", title, PHONE_VIEWPORT);
    await captureScreen(page, `phone linked items ${title}`, FEATURE, () => settleLinkList(page));
  },
);

Then(
  /^(Anna|Ben) sees the linked items section listing the file "([^"]*)"$/,
  async ({ page }, _who: string, name: string) => {
    await expect(linksOf(page).getByText(name, { exact: true })).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
  },
);

Then(
  /^(Anna|Ben) sees the linked items section without the file "([^"]*)"$/,
  async ({ page }, _who: string, name: string) => {
    await expect(linksOf(page).getByText(name, { exact: true })).toHaveCount(0);
  },
);

Then(/^Anna sees "([^"]*)" in the linked items section$/, async ({ page }, text: string) => {
  await expect(linksOf(page).getByText(text, { exact: true })).toBeVisible({
    timeout: LOAD_TIMEOUT_MS,
  });
});

Then(
  /^Anna sees the file "([^"]*)" under "File" and the event "([^"]*)" under "Event"$/,
  async ({ page }, file: string, event: string) => {
    const list = linksOf(page).getByTestId("entity-link-list");
    await expect(list.getByRole("button", { name: `${file}, File`, exact: true })).toBeVisible({
      timeout: LOAD_TIMEOUT_MS,
    });
    await expect(list.getByRole("button", { name: `${event}, Event`, exact: true })).toBeVisible();
  },
);

When("Anna signs out in the browser", async ({ page }) => {
  await page.goto(`${webBaseUrl()}/settings`);
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page.getByTestId("sign-in-submit")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
});

Then(
  "Anna sees the linked items section at phone width without horizontal scroll",
  async ({ page }) => {
    await expect(linksOf(page)).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
    expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(
      true,
    );
    await page.setViewportSize(DESKTOP_VIEWPORT);
    await captureScreen(page, "phone linked items section", FEATURE, () => settleLinkList(page));
  },
);

When(
  /^Anna opens the linked item "([^"]*)" in the linked items section$/,
  async ({ page }, name: string) => {
    await linksOf(page)
      .getByRole("button", { name: `${name}, File`, exact: true })
      .click();
  },
);

Then(/^Anna sees the file details of "([^"]*)"$/, async ({ page, world }, name: string) => {
  const { entityId } = await endpointNamed(world, name);
  await expect(page.getByTestId("file-details-page")).toBeVisible({ timeout: LOAD_TIMEOUT_MS });
  await expect
    .poll(() => new URL(page.url()).pathname)
    .toMatch(new RegExp(`/files/[^/]+/file/${entityId}$`));
});
