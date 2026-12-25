// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { sessionOf } from "../support/factories/calendar-events.js";
import { bearer } from "../support/family-sessions.js";
import { test } from "../support/fixtures.js";
import { addFieldOf, listCardTitled, listTitleField } from "../support/list-screens.js";
import { CHIP_TEST_ID, PICKER_TEST_ID } from "../support/mention-test-ids.js";
import { storedListNamed } from "../support/stored-list-named.js";
import { ownSessionOf } from "../support/own-session.js";
import { MEMBER_READY_INTERVAL_MS, MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";

const { Given, When, Then } = createBdd(test);

const editorOf = (page: Page): Locator => page.getByTestId("list-item-text-editor");

const typeInto = async (page: Page, field: Locator, text: string): Promise<void> => {
  await field.fill("");
  await field.pressSequentially(text);
  await expect(page.getByTestId(PICKER_TEST_ID).getByText("Loading people")).toHaveCount(0);
};

Given(
  /^the people who can see the list "([^"]*)" include "([^"]*)"$/,
  async ({ world }, title: string, name: string) => {
    test.info().setTimeout(180_000);
    const list = storedListNamed(world, title);
    const session = await sessionOf(world, "Anna");
    await expect
      .poll(
        async () => {
          const response = await world.api.get(`/api/lists/${list.id}/mentionables`, {
            headers: bearer(session),
            failOnStatusCode: false,
          });
          if (response.status() !== 200) {
            return `status ${response.status()}`;
          }
          const body = (await response.json()) as { users: { displayName: string }[] };
          return body.users.some((user) => user.displayName === name);
        },
        { timeout: MEMBER_READY_TIMEOUT_MS, intervals: [MEMBER_READY_INTERVAL_MS] },
      )
      .toBe(true);
  },
);

Given(
  /^Ben can see that "([^"]*)" shared the list "([^"]*)" with him$/,
  async ({ world }, sharer: string, title: string) => {
    const session = await ownSessionOf(world);
    await expect
      .poll(
        async () => {
          const response = await world.api.get("/api/lists/shared-with-me", {
            headers: bearer(session),
            failOnStatusCode: false,
          });
          if (response.status() !== 200) {
            return `status ${response.status()}`;
          }
          const body = (await response.json()) as {
            groups: { sharedByDisplayName: string; lists: { title: string }[] }[];
          };
          return body.groups.find((group) => group.lists.some((list) => list.title === title))
            ?.sharedByDisplayName;
        },
        { timeout: MEMBER_READY_TIMEOUT_MS, intervals: [MEMBER_READY_INTERVAL_MS] },
      )
      .toBe(sharer);
  },
);

When("Anna types {string} into the list title", async ({ page }, text: string) => {
  await typeInto(page, listTitleField(page), text);
});

When("Anna presses Escape in the list title", async ({ page }) => {
  await listTitleField(page).press("Escape");
});

When("Anna presses Enter in the list title", async ({ page }) => {
  await listTitleField(page).press("Enter");
});

When("Anna types {string} into the add field", async ({ page }, text: string) => {
  await typeInto(page, addFieldOf(page), text);
});

When("Anna presses ArrowDown in the add field", async ({ page }) => {
  await addFieldOf(page).press("ArrowDown");
});

When("Anna presses Tab in the add field", async ({ page }) => {
  await addFieldOf(page).press("Tab");
});

When("Anna presses Escape in the add field", async ({ page }) => {
  await addFieldOf(page).press("Escape");
});

When(
  /^Anna edits the item "([^"]*)" and types "([^"]*)"$/,
  async ({ page }, item: string, text: string) => {
    await page
      .getByTestId("list-item-row")
      .filter({ hasText: item })
      .getByTestId("list-item-actions")
      .click();
    await page.getByTestId("list-item-action-edit").click();
    await typeInto(page, editorOf(page), text);
  },
);

When("Anna presses Enter in the item editor", async ({ page }) => {
  await editorOf(page).press("Enter");
});

Then("the list title field reads {string}", async ({ page }, text: string) => {
  await expect(listTitleField(page)).toHaveValue(text);
});

Then("the add field reads {string}", async ({ page }, text: string) => {
  await expect(addFieldOf(page)).toHaveValue(text);
});

Then("the people picker says no one else can see the list", async ({ page }) => {
  await expect(page.getByTestId(PICKER_TEST_ID)).toContainText("No one else can see this list");
});

Then(
  "the detail title of the list shows the name chip {string}",
  async ({ page }, chip: string) => {
    await expect(page.getByTestId("list-detail-header").getByTestId(CHIP_TEST_ID)).toHaveText(chip);
  },
);

Then(
  /^the item "([^"]*)" shows the name chip "([^"]*)"$/,
  async ({ page }, item: string, chip: string) => {
    await expect(
      page
        .getByTestId("list-item-row")
        .or(page.getByTestId("mobile-item-row"))
        .filter({ hasText: item })
        .getByTestId(CHIP_TEST_ID),
    ).toHaveText(chip);
  },
);

Then(
  "the phone top bar of the list shows the name chip {string}",
  async ({ page }, chip: string) => {
    await expect(page.getByTestId("lists-mobile-header").getByTestId(CHIP_TEST_ID)).toHaveText(
      chip,
    );
  },
);

Then(
  /^the card of the list "([^"]*)" shows the name chip "([^"]*)"$/,
  async ({ page }, title: string, chip: string) => {
    await expect(listCardTitled(page, title).getByTestId(CHIP_TEST_ID)).toHaveText(chip);
  },
);

Then(
  /^the shared card of the list "([^"]*)" shows the name chip "([^"]*)"$/,
  async ({ page }, title: string, chip: string) => {
    await expect(
      page.getByTestId("shared-list-card").filter({ hasText: title }).getByTestId(CHIP_TEST_ID),
    ).toHaveText(chip);
  },
);
