// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsActor } from "../../types.js";
import { createList } from "../create-list.js";
import { createListItem } from "../create-list-item.js";
import { setListItemChecked } from "../set-list-item-checked.js";
import { shareList } from "../shares/share-list.js";
import { trashList } from "../trash-list.js";
import { trashListItem } from "../trash-list-item.js";
import { listListItems } from "./list-list-items.js";

describe("list items read", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const owner = randomUUID();
  const sharee = randomUUID();
  const stranger = randomUUID();
  const familyId = randomUUID();
  const familyMember = randomUUID();
  const outsider = randomUUID();
  const ownerActor: ListsActor = { userId: owner, familyId: null };
  const ownerScope = { ownerUserId: owner, ownerFamilyId: null };
  const familyOwnerActor: ListsActor = { userId: owner, familyId };
  const familyMemberActor: ListsActor = { userId: familyMember, familyId };
  const outsiderActor: ListsActor = { userId: outsider, familyId };
  const familyScope = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES
         ($1, 'Owner', 1), ($2, 'Sharee', 1), ($3, 'Stranger', 1)`,
      [owner, sharee, stranger],
    );
  });

  const personalList = () =>
    createList(db.db, ownerActor, ownerScope, {
      scope: "personal",
      title: "Groceries",
      listType: "shopping",
    });

  const addItem = async (actor: ListsActor, listId: string, text: string) => {
    const outcome = await createListItem(db.db, actor, listId, { text });
    if (outcome.outcome !== "found") {
      throw new Error("item was not created");
    }
    return outcome.value;
  };

  const textsOf = (outcome: Awaited<ReturnType<typeof listListItems>>) => {
    if (outcome.outcome !== "found") {
      throw new Error("expected the items of the list");
    }
    return outcome.value.map((item) => item.text);
  };

  it("lists the open items by position, then the checked items after them", async () => {
    const list = await personalList();
    const milk = await addItem(ownerActor, list.id, "Milk");
    await addItem(ownerActor, list.id, "Eggs");
    await addItem(ownerActor, list.id, "Bread");
    await setListItemChecked(db.db, ownerActor, milk.id, 1, true);

    const outcome = await listListItems(db.db, ownerActor, list.id);

    expect(textsOf(outcome)).toEqual(["Eggs", "Bread", "Milk"]);
    expect(outcome).toMatchObject({
      outcome: "found",
      value: [
        { text: "Eggs", checked: false, status: "to_buy" },
        { text: "Bread", checked: false, status: "to_buy" },
        { text: "Milk", checked: true, status: "bought" },
      ],
    });
  });

  it("answers found with no items for a list without items", async () => {
    const list = await personalList();

    expect(await listListItems(db.db, ownerActor, list.id)).toEqual({
      outcome: "found",
      value: [],
    });
  });

  it("hides a trashed item from the list", async () => {
    const list = await personalList();
    await addItem(ownerActor, list.id, "Eggs");
    const bread = await addItem(ownerActor, list.id, "Bread");
    await trashListItem(db.db, ownerActor, bread.id);

    expect(textsOf(await listListItems(db.db, ownerActor, list.id))).toEqual(["Eggs"]);
  });

  it("answers not-found for a trashed list, and for a list that does not exist", async () => {
    const list = await personalList();
    await trashList(db.db, ownerActor, list.id);

    expect(await listListItems(db.db, ownerActor, list.id)).toEqual({ outcome: "not-found" });
    expect(await listListItems(db.db, ownerActor, randomUUID())).toEqual({
      outcome: "not-found",
    });
  });

  it("answers not-found to a stranger, who never sees the items", async () => {
    const list = await personalList();
    await addItem(ownerActor, list.id, "Milk");

    expect(await listListItems(db.db, { userId: stranger, familyId: null }, list.id)).toEqual({
      outcome: "not-found",
    });
  });

  it("lets a view sharee read the items", async () => {
    const list = await personalList();
    await addItem(ownerActor, list.id, "Milk");
    await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

    expect(
      textsOf(await listListItems(db.db, { userId: sharee, familyId: null }, list.id)),
    ).toEqual(["Milk"]);
  });

  it("lets a family member read the items of a family list and refuses a person outside the family", async () => {
    await seedFamilyMember(db.admin, familyId, owner, true);
    await seedFamilyMember(db.admin, familyId, familyMember, true);
    await seedFamilyMember(db.admin, familyId, outsider, false);
    const list = await createList(db.db, familyOwnerActor, familyScope, {
      scope: "family",
      title: "Home groceries",
      listType: "shopping",
    });
    await addItem(familyOwnerActor, list.id, "Eggs");

    expect(textsOf(await listListItems(db.db, familyMemberActor, list.id))).toEqual(["Eggs"]);
    expect(await listListItems(db.db, outsiderActor, list.id)).toEqual({ outcome: "not-found" });
  });
});
