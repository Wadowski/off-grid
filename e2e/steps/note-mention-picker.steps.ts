// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { headersFor } from "../support/factories/notes.js";
import { ownSessionOf } from "../support/own-session.js";
import { membershipDiagnosis } from "../support/membership-diagnosis.js";
import { test } from "../support/fixtures.js";

const { Given, Then, When } = createBdd(test);

const RAW_EDITOR_TEST_ID = "note-raw-editor";
const PICKER_TEST_ID = "mention-picker";
const PREVIEW_TEST_ID = "markdown-preview";
const CHIP_TEST_ID = "mention-chip";

const pickerOption = (page: Page, name: string): Locator =>
  page.getByRole("option", { name, exact: true });

const rawEditorOf = (page: Page): Locator => page.getByTestId(RAW_EDITOR_TEST_ID);

Then(/^Anna sees the people picker listing "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(pickerOption(page, name)).toBeVisible();
});

Then(/^Anna sees the people picker without "([^"]*)"$/, async ({ page }, name: string) => {
  await expect(pickerOption(page, name)).toHaveCount(0);
});

Then("Anna sees no people picker", async ({ page }) => {
  await expect(page.getByTestId(PICKER_TEST_ID)).toHaveCount(0);
});

When("Anna presses Enter in the people picker", async ({ page }) => {
  await rawEditorOf(page).press("Enter");
});

When("Anna closes the people picker with Escape", async ({ page }) => {
  await rawEditorOf(page).press("Escape");
});

When(/^Anna taps "([^"]*)" in the people picker$/, async ({ page }, name: string) => {
  await pickerOption(page, name).click();
});

Then(/^the editor text reads "([^"]*)"$/, async ({ page }, text: string) => {
  await expect(rawEditorOf(page)).toHaveValue(text);
});

Then(/^Anna sees the name chip "([^"]*)" in the preview$/, async ({ page }, text: string) => {
  await expect(page.getByTestId(PREVIEW_TEST_ID).getByTestId(CHIP_TEST_ID)).toHaveText(text);
});

Given(
  /^the people who can see the family note "([^"]*)" include "([^"]*)"$/,
  async ({ world }, title: string, name: string) => {
    const note = world.notes?.notes[title];
    if (note === undefined) {
      throw new Error(`The note ${title} was not set up in this scenario.`);
    }
    // The scenario's own time limit is 30 seconds, which would cut the readiness wait below
    // short. Extend this scenario's limit so the wait can run to its own limit.
    test.info().setTimeout(180_000);
    const session = await ownSessionOf(world);
    try {
      await expect
        .poll(
          async () => {
            const response = await world.api.get(`/api/notes/${note.id}/mentionables`, {
              headers: headersFor(session, note.familyId),
              failOnStatusCode: false,
            });
            if (response.status() !== 200) {
              return `status ${response.status()}`;
            }
            const body = (await response.json()) as { users: { displayName: string }[] };
            if (body.users.some((user) => user.displayName === name)) {
              return true;
            }
            const directory = await world.api.get(
              `/api/notes/share-targets?query=${encodeURIComponent(name)}`,
              { headers: headersFor(session), failOnStatusCode: false },
            );
            const directoryBody = (await directory.json().catch(() => ({}))) as {
              users?: { displayName: string }[];
            };
            const directoryNames = (directoryBody.users ?? []).map((user) => user.displayName);
            const noteResponse = await world.api.get(`/api/notes/${note.id}`, {
              headers: headersFor(session, note.familyId),
              failOnStatusCode: false,
            });
            const noteBody = (await noteResponse.json().catch(() => ({}))) as Record<
              string,
              unknown
            >;
            const familyFields = Object.entries(noteBody)
              .filter(([key]) => key.toLowerCase().includes("family") || key === "scope")
              .map(([key, value]) => `${key}=${String(value)}`)
              .join(" ");
            return `${name} not listed; the list has: ${body.users.map((user) => user.displayName).join(", ") || "nobody"}; the share directory for "${name}" returned ${directory.status()}: ${directoryNames.join(", ") || "nobody"}; the note ${noteResponse.status()} expected family ${note.familyId}: ${familyFields || "no family fields"}`;
          },
          // The mention list reads the family-membership projection, which the event bus fills
          // after the join. On the shared CI stack that catch-up took longer than 30 seconds in
          // the picker scenarios, so the wait allows up to two minutes. The assertion is unchanged.
          { timeout: 120_000, intervals: [500] },
        )
        .toBe(true);
    } catch (error) {
      // Keep the readiness failure and add what the database holds for this family, so the
      // log shows whether the membership event reached the notes projection.
      const diagnosis = await membershipDiagnosis(note.familyId ?? "").catch(
        (diagnosisError: unknown) => `membership diagnosis failed: ${String(diagnosisError)}`,
      );
      throw new Error(`${error instanceof Error ? error.message : String(error)}\n${diagnosis}`, {
        cause: error,
      });
    }
  },
);
