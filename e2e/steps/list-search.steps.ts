// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { expect } from "@playwright/test";
import type { ConsoleMessage, Locator, Page, Request, Response } from "@playwright/test";
import { createBdd } from "playwright-bdd";
import { accountOf } from "../support/event-links-ui.js";
import {
  addListItemAs,
  archiveListAs,
  createListAs,
  removeListShareAs,
  shareListAs,
  trashListAs,
  trashListItemAs,
} from "../support/factories/lists.js";
import { familyIdNamed, sessionOf } from "../support/factories/calendar-events.js";
import { createFamilyAs } from "../support/factories/files.js";
import type { JsonResponse, Session } from "../support/factories/instance-admin.js";
import type { ListScopeName, ListTypeName } from "../support/factories/types.js";
import { test, type ScenarioWorld } from "../support/fixtures.js";
import type { KnownList, ListsScenario } from "./types.js";
import { signInThroughUi } from "../support/web-session.js";

const { Given, When, Then } = createBdd(test);

const SEARCH_RESPONSE_PATH = "/api/lists/search";
const LISTS_GROUP = "Lists";
const SEARCH_FAMILY_NAME = "Search home";

const scenarios = new WeakMap<ScenarioWorld, ListsScenario>();
const signedInAs = new WeakMap<Page, string>();

const scenarioOf = (world: ScenarioWorld): ListsScenario => {
  const known = scenarios.get(world);
  if (known !== undefined) {
    return known;
  }
  const created = { lists: new Map<string, KnownList>(), items: new Map<string, string>() };
  scenarios.set(world, created);
  return created;
};

const expectStatus = (response: JsonResponse, status: number, message: string): void => {
  expect(
    response.status,
    `${message} (status ${response.status}, body ${JSON.stringify(response.body)})`,
  ).toBe(status);
};

const idOf = (response: JsonResponse): string => (response.body as { id: string }).id;

const versionOf = (response: JsonResponse): number =>
  (response.body as { version: number }).version;

const knownListNamed = (world: ScenarioWorld, title: string): KnownList => {
  const known = scenarioOf(world).lists.get(title);
  if (known === undefined) {
    throw new Error(`The list "${title}" was not created in this scenario.`);
  }
  return known;
};

const knownItemNamed = (world: ScenarioWorld, text: string): string => {
  const known = scenarioOf(world).items.get(text);
  if (known === undefined) {
    throw new Error(`The item "${text}" was not created in this scenario.`);
  }
  return known;
};

const annaSessionOf = (world: ScenarioWorld): Promise<Session> => sessionOf(world, "Anna");

const annaUserIdOf = (world: ScenarioWorld): string => {
  const anna = world.people?.anna;
  if (anna === undefined) {
    throw new Error("Anna is not signed in in this scenario.");
  }
  return anna.userId;
};

const createListWithItem = async (
  world: ScenarioWorld,
  who: string,
  input: {
    scope: ListScopeName;
    listType: ListTypeName;
    title: string;
    itemText?: string | null;
    familyName?: string;
  },
): Promise<void> => {
  const session = await sessionOf(world, who);
  const familyId = input.familyName === undefined ? null : familyIdNamed(world, input.familyName);
  const created = await createListAs(
    world.api,
    session,
    { scope: input.scope, title: input.title, listType: input.listType },
    familyId,
  );
  expectStatus(created, 201, `${input.title} could not be created`);
  const listId = idOf(created);
  scenarioOf(world).lists.set(input.title, { id: listId, version: versionOf(created) });
  (world.lists ??= { lists: {} }).lists[input.title] = {
    id: listId,
    title: input.title,
    ownerName: who,
    familyId,
  };
  if (input.itemText !== undefined && input.itemText !== null) {
    await addItem(world, session, listId, input.itemText, familyId);
  }
};

const addItem = async (
  world: ScenarioWorld,
  session: Session,
  listId: string,
  text: string,
  familyId: string | null,
): Promise<void> => {
  const added = await addListItemAs(world.api, session, listId, text, familyId);
  expectStatus(added, 201, `${text} could not be added`);
  scenarioOf(world).items.set(text, idOf(added));
};

const signInAs = async (page: Page, world: ScenarioWorld, who: string): Promise<void> => {
  if (signedInAs.get(page) === who) {
    return;
  }
  await createFamilyAs(world.api, await sessionOf(world, who), SEARCH_FAMILY_NAME);
  await signInThroughUi(page, accountOf(world, who));
  signedInAs.set(page, who);
};

const searchDialogOf = (page: Page): Locator => page.getByTestId("search-dialog");

const searchFieldOf = (page: Page): Locator =>
  searchDialogOf(page).getByRole("combobox", {
    name: "Search events, notes, files and lists",
  });

const groupOf = (page: Page, name: string): Locator =>
  searchDialogOf(page).getByRole("group", { name, exact: true });

const resultNamed = (page: Page, title: string): Locator =>
  searchDialogOf(page).getByRole("option", { name: new RegExp(title, "i") });

const searchFor = async (page: Page, query: string): Promise<void> => {
  await expect(async () => {
    if (!(await searchDialogOf(page).isVisible())) {
      await page.keyboard.press("Control+K");
    }
    await expect(searchDialogOf(page)).toBeVisible({ timeout: 1000 });
  }).toPass();
  const field = searchFieldOf(page);
  const observed: string[] = [];
  const onRequest = (request: Request): void => {
    if (request.url().includes("/api/")) {
      observed.push(`request ${request.method()} ${request.url()}`);
    }
  };
  const onResponse = (response: Response): void => {
    if (response.url().includes("/api/")) {
      observed.push(`response ${response.status()} ${response.url()}`);
    }
  };
  const onPageError = (error: Error): void => {
    observed.push(`page error ${error.message}`);
  };
  const onConsole = (message: ConsoleMessage): void => {
    if (message.type() === "error" || message.type() === "warning") {
      observed.push(`console ${message.type()} ${message.text()}`);
    }
  };
  const onRequestFailed = (request: Request): void => {
    observed.push(`failed ${request.url()} ${request.failure()?.errorText ?? ""}`);
  };
  page.on("request", onRequest);
  page.on("response", onResponse);
  page.on("requestfailed", onRequestFailed);
  page.on("pageerror", onPageError);
  page.on("console", onConsole);
  try {
    await expect(async () => {
      const listsSearched = page.waitForResponse(
        (response) =>
          response.url().includes(SEARCH_RESPONSE_PATH) &&
          new URL(response.url()).searchParams.get("q") === query,
        { timeout: 8_000 },
      );
      await field.fill("");
      await field.fill(query);
      await listsSearched;
    }).toPass({ timeout: 30_000 });
  } catch (error) {
    const dialogText = await searchDialogOf(page)
      .innerText({ timeout: 2_000 })
      .catch(() => "(no dialog)");
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Search for "${query}" got no lists response. ${reason}\nField value: ${await field.inputValue().catch(() => "(unreadable)")}\nDialog text: ${dialogText.slice(0, 600)}\nAPI calls seen:\n${observed.join("\n")}`,
      { cause: error },
    );
  } finally {
    page.off("request", onRequest);
    page.off("response", onResponse);
    page.off("requestfailed", onRequestFailed);
    page.off("pageerror", onPageError);
    page.off("console", onConsole);
  }
};

Given(
  /^(Anna|Ben|Cara) has a personal (general|shopping) list "([^"]*)"(?: with the item "([^"]*)")?$/,
  async ({ world }, who: string, listType: string, title: string, itemText?: string | null) => {
    await createListWithItem(world, who, {
      scope: "personal",
      listType: listType as ListTypeName,
      title,
      itemText,
    });
  },
);

Given(
  /^Anna has a family (general|shopping) list "([^"]*)" with the item "([^"]*)" in the family "([^"]*)"$/,
  async ({ world }, listType: string, title: string, itemText: string, family: string) => {
    await createListWithItem(world, "Anna", {
      scope: "family",
      listType: listType as ListTypeName,
      title,
      itemText,
      familyName: family,
    });
  },
);

Given(
  /^Anna has an archived personal (general|shopping) list "([^"]*)" with the item "([^"]*)"$/,
  async ({ world }, listType: string, title: string, itemText: string) => {
    await createListWithItem(world, "Anna", {
      scope: "personal",
      listType: listType as ListTypeName,
      title,
      itemText,
    });
    const session = await annaSessionOf(world);
    const known = knownListNamed(world, title);
    const archived = await archiveListAs(world.api, session, known.id, known.version);
    expectStatus(archived, 200, `${title} could not be archived`);
  },
);

Given(/^Anna has moved the list "([^"]*)" to the trash$/, async ({ world }, title: string) => {
  const session = await annaSessionOf(world);
  const trashed = await trashListAs(world.api, session, knownListNamed(world, title).id);
  expectStatus(trashed, 200, `${title} could not be moved to the trash`);
});

Given(/^Anna has moved the item "([^"]*)" to the trash$/, async ({ world }, text: string) => {
  const session = await annaSessionOf(world);
  const trashed = await trashListItemAs(world.api, session, knownItemNamed(world, text));
  expectStatus(trashed, 200, `${text} could not be moved to the trash`);
});

const shareListForViewing = async (
  world: ScenarioWorld,
  owner: string,
  title: string,
  target: string,
): Promise<void> => {
  const session = await sessionOf(world, owner);
  const listId = knownListNamed(world, title).id;
  const sharedWithUserId = target === "Anna" ? annaUserIdOf(world) : target;
  await expect(async () => {
    const shared = await shareListAs(world.api, session, listId, {
      sharedWithUserId,
      accessType: "view",
    });
    expectStatus(shared, 201, `${title} could not be shared`);
  }).toPass({ timeout: 20_000 });
};

Given(
  /^Ben has shared the list "([^"]*)" with Anna for viewing$/,
  async ({ world }, title: string) => {
    await shareListForViewing(world, "Ben", title, "Anna");
  },
);

When(/^Ben shares the list "([^"]*)" with Anna for viewing$/, async ({ world }, title: string) => {
  await shareListForViewing(world, "Ben", title, "Anna");
});

When(
  /^Ben removes the share of the list "([^"]*)" from Anna$/,
  async ({ world }, title: string) => {
    const session = await sessionOf(world, "Ben");
    const removed = await removeListShareAs(
      world.api,
      session,
      knownListNamed(world, title).id,
      annaUserIdOf(world),
    );
    expectStatus(removed, 200, `the share of ${title} could not be removed`);
  },
);

When(/^(Anna|Ben) searches for "([^"]*)"$/, async ({ page, world }, who: string, query: string) => {
  await signInAs(page, world, who);
  await searchFor(page, query);
});

When(
  /^(Anna|Ben) chooses the result "([^"]*)"$/,
  async ({ page, world }, who: string, title: string) => {
    await signInAs(page, world, who);
    await resultNamed(page, title).click();
  },
);

Then(/^the Lists group shows "([^"]*)"$/, async ({ page }, title: string) => {
  await expect(
    groupOf(page, LISTS_GROUP).getByRole("option", { name: new RegExp(title, "i") }),
  ).toBeVisible();
});

Then("the search shows no Lists group", async ({ page }) => {
  await expect(groupOf(page, LISTS_GROUP)).toHaveCount(0);
});

Then(/^the result "([^"]*)" says "([^"]*)"$/, async ({ page }, title: string, caption: string) => {
  await expect(resultNamed(page, title)).toContainText(caption);
});

Then(/^Anna sees the list "([^"]*)"$/, async ({ page, world }, title: string) => {
  const listId = knownListNamed(world, title).id;
  await expect.poll(() => new URL(page.url()).pathname).toBe(`/lists/${listId}`);
});
