// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect, type Locator, type Page } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { createFamilyAs } from "../support/factories/files.js";
import { createNoteAs, headersFor } from "../support/factories/notes.js";
import { eventually } from "../support/eventually.js";
import { shareNoteAs, removeNoteShareAs } from "../support/factories/note-shares.js";
import { signedInPerson, type SignedInPerson } from "../support/factories/notifications.js";
import type { NotesWorld, ShareLevel, StoredNote } from "../support/factories/types.js";
import { holdResponseUntilReleased } from "../support/hold-response-until-released.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import { MEMBER_READY_TIMEOUT_MS } from "../support/timing.js";
import { webBaseUrl } from "../support/stack.js";
import { expectEmptyState } from "../support/expect-empty-state.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
const PHONE_VIEWPORT = { width: 375, height: 812 };
const LEVELS: Record<string, ShareLevel> = { viewing: "view", editing: "edit" };
const SHARED_LIST_ROUTE = /\/api\/notes\/shared-with-me(\?.*)?$/;
const LIVE_STREAM_ROUTE = /\/me\/notifications\/stream/;
const SECTION_TEST_ID = "rail-shared-with-me";
const MAX_KEYBOARD_STEPS = 60;
const CHANGE_TIMEOUT = { timeout: MEMBER_READY_TIMEOUT_MS };
const FIRST_FAMILY_NAME = "Home";

const notesOf = (world: ScenarioWorld): NotesWorld => {
  world.notes ??= { notes: {}, viewedVersions: {}, activeFamilies: {} };
  return world.notes;
};

const personOf = async (world: ScenarioWorld, name: string): Promise<SignedInPerson> => {
  const existing = world.people?.[name];
  if (existing !== undefined) {
    return existing;
  }
  const created = await signedInPerson(world.api, name);
  world.people = { ...world.people, [name]: created };
  return created;
};

const noteOf = (world: ScenarioWorld, title: string): StoredNote => {
  const note = notesOf(world).notes[title];
  if (note === undefined) {
    throw new Error(`The note ${title} was not set up in this scenario.`);
  }
  return note;
};

const writeNote = async (
  world: ScenarioWorld,
  owner: string,
  title: string,
): Promise<StoredNote> => {
  const existing = notesOf(world).notes[title];
  if (existing !== undefined) {
    return existing;
  }
  const person = await personOf(world, owner);
  const response = await createNoteAs(world.api, person.session, {
    scope: "personal",
    title,
    content: "",
  });
  expect(response.status, `${owner} could not write the note ${title}`).toBe(201);
  const note: StoredNote = {
    id: (response.body as { id: string }).id,
    title,
    ownerName: owner,
    familyId: null,
  };
  notesOf(world).notes[title] = note;
  return note;
};

const SHARE_TARGET_PAGE_SIZE = 100;

const isListedAsShareTarget = async (
  world: ScenarioWorld,
  sharer: SignedInPerson,
  sharee: SignedInPerson,
): Promise<boolean> => {
  let cursor: string | null = null;
  for (;;) {
    const response = await world.api.get("/api/notes/share-targets", {
      headers: headersFor(sharer.session),
      params:
        cursor === null
          ? { limit: SHARE_TARGET_PAGE_SIZE }
          : { limit: SHARE_TARGET_PAGE_SIZE, cursor },
      failOnStatusCode: false,
    });
    if (!response.ok()) {
      throw new Error(`listing the share targets failed with status ${response.status()}`);
    }
    const body = (await response.json()) as {
      users: { userId: string }[];
      nextCursor: string | null;
    };
    if (body.users.some((user) => user.userId === sharee.userId)) {
      return true;
    }
    if (body.nextCursor === null) {
      return false;
    }
    cursor = body.nextCursor;
  }
};

const waitUntilShareTarget = async (
  world: ScenarioWorld,
  sharer: SignedInPerson,
  sharee: SignedInPerson,
  target: string,
): Promise<void> => {
  await eventually(
    async () => {
      if (!(await isListedAsShareTarget(world, sharer, sharee))) {
        throw new Error(`${target} is not yet listed as a share target`);
      }
    },
    { timeout: MEMBER_READY_TIMEOUT_MS, interval: 200 },
  );
};

const shareOf = async (
  world: ScenarioWorld,
  owner: string,
  title: string,
  target: string,
  level: string,
): Promise<void> => {
  const note = await writeNote(world, owner, title);
  const sharer = await personOf(world, owner);
  const sharee = await personOf(world, target);
  await waitUntilShareTarget(world, sharer, sharee, target);
  const response = await shareNoteAs(world.api, sharer.session, note.id, {
    sharedWithUserId: sharee.userId,
    accessType: LEVELS[level] ?? "view",
  });
  expect(response.status, `${owner} could not share ${title} with ${target}`).toBeLessThan(300);
};

const railOf = (page: Page): Locator => page.getByTestId("collections-rail");
const sectionOf = (page: Page): Locator => page.getByTestId(SECTION_TEST_ID);
const readerOf = (page: Page): Locator => page.getByTestId("shared-note-reader");

const openNotesPage = async (page: Page, viewport: { width: number; height: number }) => {
  await page.setViewportSize(viewport);
  await page.goto(`${webBaseUrl()}/notes`);
};

const openSharedNoteFromRail = async (page: Page, title: string): Promise<void> => {
  await openNotesPage(page, DESKTOP_VIEWPORT);
  await sectionOf(page).getByRole("link", { name: title }).click();
};

const isFocusedOn = (locator: Locator): Promise<boolean> =>
  locator.evaluate((element) => element === document.activeElement);

Given("Ben is signed in to the web app", async ({ page, world }) => {
  const ben = await personOf(world, "Ben");
  await createFamilyAs(world.api, ben.session, FIRST_FAMILY_NAME);
  await signInThroughUi(page, { email: ben.email, password: ben.password, displayName: "Ben" });
});

Given(
  /^(\w+) has written the personal note "([^"]*)"$/,
  async ({ world }, owner: string, title: string) => {
    await writeNote(world, owner, title);
  },
);

Given(
  /^(\w+) has shared the personal note "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, owner: string, title: string, target: string, level: string) => {
    await shareOf(world, owner, title, target, level);
  },
);

Given(/^Ben has the notes page open on a desktop screen$/, async ({ page }) => {
  await openNotesPage(page, DESKTOP_VIEWPORT);
  await expect(railOf(page)).toBeVisible();
});

Given(
  /^Ben has the shared note "([^"]*)" open on a desktop screen$/,
  async ({ page }, title: string) => {
    await openSharedNoteFromRail(page, title);
    await expect(readerOf(page)).toBeVisible();
  },
);

Given("Ben's live stream is cut", async ({ page }) => {
  await page.route(LIVE_STREAM_ROUTE, (route) => route.abort());
});

Given("the shared notes load slowly", async ({ page }) => {
  await holdResponseUntilReleased(page, { key: "shared-notes", pattern: SHARED_LIST_ROUTE });
});

const sharedListFailures = new WeakMap<Page, { failing: boolean }>();

Given("the shared notes fail to load until Ben retries", async ({ page }) => {
  const state = { failing: true };
  sharedListFailures.set(page, state);
  await page.route(SHARED_LIST_ROUTE, async (route) => {
    if (route.request().method() !== "GET" || !state.failing) {
      await route.continue();
      return;
    }
    await route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
});

When(/^Ben opens the notes page on a desktop screen$/, async ({ page }) => {
  await openNotesPage(page, DESKTOP_VIEWPORT);
});

When(
  /^Ben opens the notes page on a desktop screen in the (light|dark) theme$/,
  async ({ page }, theme: string) => {
    await page.emulateMedia({ colorScheme: theme === "dark" ? "dark" : "light" });
    await openNotesPage(page, DESKTOP_VIEWPORT);
  },
);

When(/^Ben opens the notes page on a phone$/, async ({ page }) => {
  await openNotesPage(page, PHONE_VIEWPORT);
});

When(
  /^Ben opens the shared note "([^"]*)" on a desktop screen$/,
  async ({ page }, title: string) => {
    page.on("response", (response) => {
      if (!response.url().includes("/links?")) {
        return;
      }
      void response
        .text()
        .then((body) =>
          console.log(`LINKS-DIAG status=${response.status()} body=${body.slice(0, 400)}`),
        )
        .catch(() => console.log(`LINKS-DIAG status=${response.status()} body=unreadable`));
    });
    await openSharedNoteFromRail(page, title);
  },
);

When(/^Ben selects the shared note "([^"]*)" in the rail$/, async ({ page }, title: string) => {
  await sectionOf(page).getByRole("link", { name: title }).click();
});

When(
  /^Ben moves through the collections rail with the keyboard to the shared note "([^"]*)"$/,
  async ({ page }, title: string) => {
    const target = sectionOf(page).getByRole("link", { name: title });
    await page.getByTestId("rail-all-notes").focus();
    for (let step = 0; step < MAX_KEYBOARD_STEPS; step += 1) {
      if (await isFocusedOn(target)) {
        return;
      }
      await page.keyboard.press("Tab");
    }
    throw new Error(`The keyboard could not reach the shared note ${title}.`);
  },
);

When("Ben opens the focused shared note with the keyboard", async ({ page }) => {
  await page.keyboard.press("Enter");
});

When(/^Ben returns to the notes page$/, async ({ page }) => {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
});

When(/^Ben selects Retry in the "Shared with me" section$/, async ({ page }) => {
  const failure = sharedListFailures.get(page);
  if (failure !== undefined) {
    failure.failing = false;
  }
  await sectionOf(page).getByTestId("rail-retry").click();
});

When(
  /^(\w+) shares the personal note "([^"]*)" with (\w+) for (viewing|editing)$/,
  async ({ world }, owner: string, title: string, target: string, level: string) => {
    await shareOf(world, owner, title, target, level);
  },
);

When(
  /^(\w+) removes the share of "([^"]*)" from (\w+)$/,
  async ({ world }, owner: string, title: string, target: string) => {
    const note = noteOf(world, title);
    const sharer = await personOf(world, owner);
    const sharee = await personOf(world, target);
    const response = await removeNoteShareAs(world.api, sharer.session, note.id, sharee.userId);
    expect(response.status, `${owner} could not remove the share of ${title}`).toBeLessThan(300);
  },
);

When(
  /^Ben opens the shared notes of (\w+) on the Folders screen$/,
  async ({ page }, sharer: string) => {
    await page.getByTestId("shared-sharer-row").filter({ hasText: sharer }).click();
  },
);

When(/^Ben opens the shared note "([^"]*)" from the list$/, async ({ page }, title: string) => {
  await page.getByTestId("shared-note-row").filter({ hasText: title }).click();
});

Then(/^the "Shared with me" section shows (\d+) notes?$/, async ({ page }, count: string) => {
  const label = Number(count) === 1 ? "1 note" : `${count} notes`;
  await expect(sectionOf(page)).toContainText(label, CHANGE_TIMEOUT);
});

Then(
  /^the "Shared with me" section lists "([^"]*)" under (\w+)$/,
  async ({ page }, title: string, sharer: string) => {
    const group = sectionOf(page).getByRole("list", { name: `Shared by ${sharer}` });
    await expect(group.getByRole("link", { name: title })).toBeVisible(CHANGE_TIMEOUT);
  },
);

Then(
  /^the "Shared with me" section no longer lists "([^"]*)"$/,
  async ({ page }, title: string) => {
    await expect(sectionOf(page).getByRole("link", { name: title })).toHaveCount(0, CHANGE_TIMEOUT);
  },
);

Then(
  /^the "Shared with me" section shows the empty state "([^"]*)" with the helper "([^"]*)"$/,
  async ({ page }, title: string, helper: string) => {
    await expectEmptyState(page.getByTestId("rail-shared-empty"), title, helper);
  },
);

Then(/^the "Shared with me" section shows a loading skeleton$/, async ({ page }) => {
  await expect(page.getByTestId("rail-shared-skeleton")).toBeVisible();
});

Then(
  /^the "Shared with me" section shows the error "([^"]*)"$/,
  async ({ page }, message: string) => {
    await expect(page.getByTestId("rail-shared-with-me-error")).toContainText(message);
  },
);

Then(/^the personal section does not list "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(page.getByTestId("rail-personal").getByRole("link", { name: title })).toHaveCount(0);
});

Then(/^the note reader shows the label "([^"]*)"$/, async ({ page }, label: string) => {
  await expect(readerOf(page)).toContainText(label, CHANGE_TIMEOUT);
});

Then(/^the note reader has no editable controls$/, async ({ page }) => {
  console.log(
    "READER-DIAG buttons=" +
      JSON.stringify(
        await readerOf(page)
          .getByRole("button")
          .evaluateAll((els) =>
            els.map((e) => ({
              testid: e.getAttribute("data-testid"),
              text: e.textContent,
              aria: e.getAttribute("aria-label"),
            })),
          ),
      ),
  );
  await expect(readerOf(page).getByRole("textbox")).toHaveCount(0);
  await expect(
    readerOf(page)
      .getByRole("button")
      .filter({ hasNotText: /backlinks/ }),
  ).toHaveCount(0);
});

Then(/^the note reader shows the note "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(readerOf(page).getByRole("heading", { name: title })).toBeVisible(CHANGE_TIMEOUT);
});

Then(/^the note reader shows "([^"]*)"$/, async ({ page }, message: string) => {
  await expect(readerOf(page)).toContainText(message, CHANGE_TIMEOUT);
});

Then(/^the rail marks "([^"]*)" as the current note$/, async ({ page }, title: string) => {
  await expect(sectionOf(page).getByRole("link", { name: title })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

Then(
  /^the Folders screen lists (\w+) under "Shared with me" with a count of (\d+)$/,
  async ({ page }, sharer: string, count: string) => {
    const row = page.getByTestId("shared-sharer-row").filter({ hasText: sharer });
    await expect(row).toBeVisible();
    await expect(row).toContainText(String(count));
  },
);

Then(
  /^the Folders screen lists the note titles "([^"]*)" and "([^"]*)" under (\w+)$/,
  async ({ page }, first: string, second: string, sharer: string) => {
    const row = page.getByTestId("shared-sharer-row").filter({ hasText: sharer });
    await expect(row).toContainText(first);
    await expect(row).toContainText(second);
  },
);

Then(
  /^the Folders screen shows the empty state "([^"]*)" with the helper "([^"]*)" under "Shared with me"$/,
  async ({ page }, title: string, helper: string) => {
    await expectEmptyState(page.getByTestId("folders-empty-shared"), title, helper);
  },
);

Then(/^the shared notes list shows the note "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(
    page.getByTestId("shared-notes-list").getByTestId("shared-note-row").filter({ hasText: title }),
  ).toBeVisible();
});
