// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { headersFor } from "../support/factories/notes.js";
import { ownSessionOf } from "../support/own-session.js";
import { membershipDiagnosis } from "../support/membership-diagnosis.js";
import { CHIP_TEST_ID, PICKER_TEST_ID } from "../support/mention-test-ids.js";
import { test } from "../support/fixtures.js";
import { registerAccount, STRONG_PASSWORD, uniqueEmail } from "../support/factories/identity.js";
import { signInWith, type Session } from "../support/factories/instance-admin.js";
import { bearer, joinFamilyWithInvitation } from "../support/family-sessions.js";

const { Given, Then, When } = createBdd(test);

const RAW_EDITOR_TEST_ID = "note-raw-editor";

Given(
  /^Anna and Ben are both members of Anna's family "([^"]*)"$/,
  async ({ world }, family: string) => {
    const anna: Session = await ownSessionOf(world);
    const families = await world.api.get("/api/families", {
      headers: bearer(anna),
      failOnStatusCode: false,
    });
    const body = (await families.json()) as { families?: { id: string; name: string }[] };
    const familyId = (body.families ?? []).find((candidate) => candidate.name === family)?.id;
    if (familyId === undefined) {
      throw new Error(`Anna is not a member of the family "${family}".`);
    }
    const email = uniqueEmail("ben");
    const registration = await registerAccount(world.api, { email, displayName: "Ben" });
    expect(registration.status, "Ben's account could not be created").toBe(201);
    const signedIn = await signInWith(world.api, email, STRONG_PASSWORD);
    if (signedIn.session === undefined) {
      throw new Error("Ben cannot sign in.");
    }
    await joinFamilyWithInvitation(world.api, anna, signedIn.session, familyId);
  },
);
const PREVIEW_TEST_ID = "markdown-preview";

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
          { timeout: 120_000, intervals: [500] },
        )
        .toBe(true);
    } catch (error) {
      const diagnosis = await membershipDiagnosis(note.familyId ?? "").catch(
        (diagnosisError: unknown) => `membership diagnosis failed: ${String(diagnosisError)}`,
      );
      throw new Error(`${error instanceof Error ? error.message : String(error)}\n${diagnosis}`, {
        cause: error,
      });
    }
  },
);
