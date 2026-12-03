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

Then(/^the "([^"]*)" row animates out$/, async ({ page }, name: string) => {
  await expect(rowNamed(page, name)).toHaveAttribute("data-state", "leaving");
});

Then(/^the "([^"]*)" row animates in$/, async ({ page }, name: string) => {
  await expect(rowNamed(page, name)).toHaveAttribute("data-state", "entering");
});

Then(/^the "([^"]*)" row does not animate$/, async ({ page }, name: string) => {
  await expect(tableRows(page).filter({ hasText: name })).toHaveCount(0);
});

Then(/^the focus is on "([^"]*)"$/, async ({ page }, name: string) => {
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

Given("Anna has a second signed-in device", () =>
  notImplemented("Anna has a second signed-in device"),
);

Given("the family has two signed-in devices", () =>
  notImplemented("the family has two signed-in devices"),
);

When("Anna opens the devices settings on a desktop screen", () =>
  notImplemented("Anna opens the devices settings on a desktop screen"),
);

When("Anna ends the session of the second device", () =>
  notImplemented("Anna ends the session of the second device"),
);

Then("the second device is no longer listed for assistive technology", () =>
  notImplemented("the second device is no longer listed for assistive technology"),
);

Then("the second device row animates out", () =>
  notImplemented("the second device row animates out"),
);

Then("the loading skeleton fades out while the device list fades in", () =>
  notImplemented("the loading skeleton fades out while the device list fades in"),
);
