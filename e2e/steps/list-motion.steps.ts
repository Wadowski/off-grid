// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";
import { rowNamed, tableRows } from "../support/files-table.js";

const { Given, When, Then } = createBdd(test);

const LIVE_ROW_SELECTOR = '[data-testid="file-table-row"]:not([aria-hidden="true"])';

const liveRowsNamed = (page: Page, name: string) =>
  page.locator(LIVE_ROW_SELECTOR).filter({ hasText: name });

const notImplemented = (step: string): never => {
  throw new Error(`Step not implemented yet: ${step}`);
};

const focusedRowName = (page: Page): Promise<string> =>
  page.evaluate(
    () => document.activeElement?.closest('[data-testid="file-table-row"]')?.textContent ?? "",
  );

const moveToTrash = async (page: Page, name: string): Promise<void> => {
  await rowNamed(page, name).getByTestId("file-actions-trigger").click();
  await page.getByRole("menu").getByTestId("file-action-delete").click();
  await page.getByTestId("delete-entry-confirm").click();
};

When(/^Anna focuses "([^"]*)" and moves it to the trash$/, async ({ page }, name: string) => {
  await rowNamed(page, name).getByTestId("file-table-activate").focus();
  await moveToTrash(page, name);
});

Then(/^"([^"]*)" is no longer listed for assistive technology$/, async ({ page }, name: string) => {
  await expect(liveRowsNamed(page, name)).toHaveCount(0);
});

Given("the list is watched for rows that animate", async ({ page }) => {
  await page.evaluate(() => {
    const changes: { state: string; text: string }[] = [];
    (window as unknown as { rowMotion: typeof changes }).rowMotion = changes;
    const record = (element: Element): void => {
      const state = element.getAttribute("data-state");
      if (state === "leaving" || state === "entering") {
        changes.push({ state, text: element.textContent ?? "" });
      }
    };
    new MutationObserver((records) => {
      for (const change of records) {
        if (change.target instanceof Element) {
          record(change.target);
        }
        change.addedNodes.forEach((node) => {
          if (node instanceof Element) {
            record(node);
            node.querySelectorAll("[data-state]").forEach(record);
          }
        });
      }
    }).observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-state"],
    });
  });
});

const rowMotionRecorded = (page: Page, state: string, name: string): Promise<boolean> =>
  page.evaluate(
    ({ state, name }) =>
      (window as unknown as { rowMotion: { state: string; text: string }[] }).rowMotion.some(
        (change) => change.state === state && change.text.includes(name),
      ),
    { state, name },
  );

Then(/^the "([^"]*)" row animates out$/, async ({ page }, name: string) => {
  await expect.poll(() => rowMotionRecorded(page, "leaving", name)).toBe(true);
});

Then(/^the "([^"]*)" row animates in$/, async ({ page }, name: string) => {
  await expect.poll(() => rowMotionRecorded(page, "entering", name)).toBe(true);
});

Then(/^the "([^"]*)" row does not animate$/, async ({ page }, name: string) => {
  await expect(tableRows(page).filter({ hasText: name })).toHaveCount(0);
});

Then(/^the focus is on "([^"]*)"$/, async ({ page }, name: string) => {
  console.log(
    "FOCUSLOG",
    JSON.stringify(
      await page.evaluate(() => (window as unknown as { focusLog?: string[] }).focusLog ?? []),
    ),
  );
  await expect.poll(() => focusedRowName(page)).toContain(name);
});

Then("the file rows do not animate", async ({ page }) => {
  await expect(page.locator('[data-state="entering"]')).toHaveCount(0);
});

Given(/^the family has a folder called "[^"]*" with two files in the shared drive$/, () =>
  notImplemented("the family has a folder … with two files in the shared drive"),
);

When(/^Anna opens the "[^"]*" folder$/, () => notImplemented('Anna opens the "…" folder'));

Given(/^I am signed in as "[^"]*", a family administrator$/, () =>
  notImplemented("I am signed in as …, a family administrator"),
);

When("Anna opens the family manager on a desktop screen", () =>
  notImplemented("Anna opens the family manager on a desktop screen"),
);

When(/^Anna removes "[^"]*" from the family$/, () =>
  notImplemented('Anna removes "…" from the family'),
);

Given(/^the family has members "[^"]*" and "[^"]*"$/, () =>
  notImplemented("the family has members … and …"),
);

Then(/^the focus is on "[^"]*" in the family list$/, () =>
  notImplemented("the focus is on … in the family list"),
);

Given(/^an event "[^"]*" exists with the guest "[^"]*"$/, () =>
  notImplemented("an event … exists with the guest …"),
);

Given(/^an event "[^"]*" exists with a reminder "[^"]*"$/, () =>
  notImplemented("an event … exists with a reminder …"),
);

When(/^Anna opens the event "[^"]*"$/, () => notImplemented('Anna opens the event "…"'));

When(/^Anna removes the guest "[^"]*"$/, () => notImplemented('Anna removes the guest "…"'));

When(/^Anna removes the reminder "[^"]*"$/, () => notImplemented('Anna removes the reminder "…"'));

Then(/^the "[^"]*" reminder is no longer listed for assistive technology$/, () =>
  notImplemented("the … reminder is no longer listed for assistive technology"),
);

Then(/^the "[^"]*" reminder row animates out$/, () =>
  notImplemented("the … reminder row animates out"),
);

const otherDeviceEndButtons = (page: Page) =>
  page.getByTestId("settings-device-list").getByRole("button", { name: "End session" });

When("I end the session of the other device", async ({ page }) => {
  await expect(otherDeviceEndButtons(page).first()).toBeVisible();
  await otherDeviceEndButtons(page).first().click();
});

Then("the other device is no longer listed for assistive technology", async ({ page }) => {
  await expect(otherDeviceEndButtons(page)).toHaveCount(0);
});

Then("the other device row animates out", async ({ page }) => {
  await expect.poll(() => rowMotionRecorded(page, "leaving", "")).toBe(true);
});

Then("the loading skeleton fades out while the device list fades in", async ({ page }) => {
  await expect.poll(() => rowMotionRecorded(page, "leaving", "")).toBe(true);
  await expect.poll(() => rowMotionRecorded(page, "entering", "")).toBe(true);
});
