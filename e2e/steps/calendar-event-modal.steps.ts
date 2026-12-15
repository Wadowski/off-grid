// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { fillEventTimes } from "../support/event-times.js";
import { test } from "../support/fixtures.js";
import { captureScreen } from "../support/screenshots.js";
import { webBaseUrl } from "../support/stack.js";

const { When, Then } = createBdd(test);

const FEATURE = "calendar-event-modal";
const CALENDAR_PATH = "/calendar";
const EVENT_PATH = "/calendar/event/new";
const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const SHORT_PHONE_VIEWPORT = { width: 390, height: 700 };
const PHONE_WIDTH_PX = PHONE_VIEWPORT.width;
const MARKER = "__ogPageMarker";

const pathOf = (page: Page): string => new URL(page.url()).pathname;

const modal = (page: Page) => page.getByTestId("new-event-modal");

const openFromSidebar = async (page: Page): Promise<void> => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}${CALENDAR_PATH}`);
  await page.getByRole("button", { name: "New event", exact: true }).click();
  await expect.poll(() => pathOf(page)).toBe(EVENT_PATH);
  await expect(modal(page)).toBeVisible();
};

When("I open the new event modal from the calendar sidebar on a desktop", async ({ page }) => {
  await openFromSidebar(page);
});

Then("I see the new event modal over the calendar", async ({ page }) => {
  await expect(modal(page)).toBeVisible();
  await expect(page.getByRole("group", { name: "Calendar view", exact: true })).toBeVisible();
  await captureScreen(page, "new event", FEATURE);
});

const openFromFooterOnPhone = async (
  page: Page,
  viewport: { width: number; height: number },
): Promise<void> => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}${CALENDAR_PATH}`);
  await page.getByRole("button", { name: "New Event", exact: true }).click();
  await expect.poll(() => pathOf(page)).toBe(EVENT_PATH);
};

When("I open the new event modal from the calendar footer on a phone", async ({ page }) => {
  await openFromFooterOnPhone(page, PHONE_VIEWPORT);
});

When("I open the new event modal from the calendar footer on a short phone", async ({ page }) => {
  await openFromFooterOnPhone(page, SHORT_PHONE_VIEWPORT);
});

When("I scroll the new event modal to its end", async ({ page }) => {
  await modal(page)
    .locator("form")
    .evaluate((form) => {
      form.scrollTop = form.scrollHeight;
    });
});

Then(
  "the last field of the new event modal is fully visible inside the modal",
  async ({ page }) => {
    const lastField = modal(page)
      .locator("form")
      .locator("input:visible, select:visible, textarea:visible")
      .last();
    await expect(lastField).toBeVisible();
    const fieldBox = await lastField.boundingBox();
    const modalBox = await modal(page).boundingBox();
    expect(fieldBox).not.toBeNull();
    expect(modalBox).not.toBeNull();
    expect((fieldBox?.y ?? 0) + (fieldBox?.height ?? 0)).toBeLessThanOrEqual(
      (modalBox?.y ?? 0) + (modalBox?.height ?? 0),
    );
    expect(fieldBox?.y ?? -1).toBeGreaterThanOrEqual(modalBox?.y ?? 0);
  },
);

Then("the save action of the new event modal is visible inside the modal", async ({ page }) => {
  const saveButton = modal(page).getByRole("button", { name: "Add", exact: true });
  await expect(saveButton).toBeVisible();
  const saveBox = await saveButton.boundingBox();
  const modalBox = await modal(page).boundingBox();
  expect(saveBox).not.toBeNull();
  expect(modalBox).not.toBeNull();
  expect((saveBox?.y ?? 0) + (saveBox?.height ?? 0)).toBeLessThanOrEqual(
    (modalBox?.y ?? 0) + (modalBox?.height ?? 0),
  );
  expect(saveBox?.y ?? -1).toBeGreaterThanOrEqual(modalBox?.y ?? 0);
});

Then("I see the new event modal at phone width", async ({ page }) => {
  await expect(modal(page)).toBeVisible();
  await expect
    .poll(async () => (await modal(page).boundingBox())?.width ?? 0)
    .toBeGreaterThanOrEqual(PHONE_WIDTH_PX - 1);
  expect(await page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")).toBe(
    true,
  );
});

Then(
  "the calendar picker in the new event modal shows {string} at phone width",
  async ({ page }, calendarName: string) => {
    const picker = modal(page).getByRole("combobox", { name: "Calendar", exact: true });
    await expect(picker).toBeVisible();
    await expect(picker.locator("option:checked")).toHaveText(calendarName);
    const box = await picker.boundingBox();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(PHONE_WIDTH_PX);
    await captureScreen(page, "new event calendar picker", FEATURE);
  },
);

When("I type {string} as the event title", async ({ page }, title: string) => {
  await page.getByLabel("Title", { exact: true }).fill(title);
});

When("I close the new event modal without saving", async ({ page }) => {
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect.poll(() => pathOf(page)).toBe(CALENDAR_PATH);
  await expect(modal(page)).toHaveCount(0);
});

Then("no event named {string} is listed", async ({ page }, title: string) => {
  await expect(page.getByRole("group", { name: "Calendar view", exact: true })).toBeVisible();
  await expect(page.getByTestId("calendar-agenda-skeleton")).toHaveCount(0);
  await expect(page.getByTestId("calendar-day-skeleton")).toHaveCount(0);
  await expect(page.getByTestId("calendar-week-skeleton")).toHaveCount(0);
  await expect(page.getByTestId("calendar-month-skeleton")).toHaveCount(0);
  await expect(page.getByText(title, { exact: true })).toHaveCount(0);
});

When(
  "I create a timed event named {string} on the calendar {string} from the new event modal",
  async ({ page }, title: string, calendarName: string) => {
    await openFromSidebar(page);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await modal(page).locator("select").selectOption({ label: calendarName });
    await fillEventTimes(page, { startTime: "09:00", endTime: "10:00" });
    await page.evaluate((key) => {
      Object.assign(globalThis, { [key]: "kept" });
    }, MARKER);
    await page.getByRole("button", { name: "Create Event", exact: true }).click();
    await expect.poll(() => pathOf(page)).toBe(CALENDAR_PATH);
    await expect(modal(page)).toHaveCount(0);
  },
);

Then(
  "I see the saved event {string} in the agenda without a reload",
  async ({ page }, title: string) => {
    await expect(page.getByText(title, { exact: true }).first()).toBeVisible();
    const marker = await page.evaluate((key) => Reflect.get(globalThis, key), MARKER);
    expect(marker).toBe("kept");
  },
);

When("I open the new event page directly", async ({ page }) => {
  await page.setViewportSize(DESKTOP_VIEWPORT);
  await page.goto(`${webBaseUrl()}${EVENT_PATH}`);
});

Then("I see the new event modal over the agenda view", async ({ page }) => {
  await expect(modal(page)).toBeVisible();
  await expect(
    page
      .getByRole("group", { name: "Calendar view", exact: true })
      .getByRole("button", { name: "Agenda", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

Then("I see the guest field in the new event modal", async ({ page }) => {
  await expect(modal(page).getByTestId("guest-field")).toBeVisible();
});

When("I try to save an event without a title", async ({ page }) => {
  await openFromSidebar(page);
  await page.getByRole("button", { name: "Create Event", exact: true }).click();
});

When(
  "I try to save an event named {string} that ends before it starts",
  async ({ page }, title: string) => {
    await openFromSidebar(page);
    await page.getByLabel("Title", { exact: true }).fill(title);
    await fillEventTimes(page, { startTime: "12:00", endTime: "10:00" });
    await page.getByRole("button", { name: "Create Event", exact: true }).click();
  },
);
