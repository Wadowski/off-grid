// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { decodeSuggestionCursor } from "../../domain/suggestions/decode-suggestion-cursor.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import type { ListsActor } from "../../types.js";
import { createListItem } from "../create-list-item.js";
import { createList } from "../create-list.js";
import { trashList } from "../trash-list.js";
import { trashListItem } from "../trash-list-item.js";
import { removeListShare } from "../shares/remove-list-share.js";
import { shareList } from "../shares/share-list.js";
import { listItemSuggestions } from "./list-item-suggestions.js";

describe("list item suggestions", { timeout: 60_000 }, () => {
  let db: ListsTestDatabase;
  const userId = randomUUID();
  const otherUserId = randomUUID();
  const familyId = randomUUID();
  const otherFamilyId = randomUUID();
  const actor: ListsActor = { userId, familyId: null };
  const familyActor: ListsActor = { userId, familyId };
  const otherActor: ListsActor = { userId: otherUserId, familyId: null };
  const otherFamilyActor: ListsActor = { userId: otherUserId, familyId: otherFamilyId };

  beforeAll(async () => {
    db = await startListsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, userId, true);
    await seedFamilyMember(db.admin, otherFamilyId, otherUserId, true);
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES ($1, 'Me', 1), ($2, 'Other', 1)`,
      [userId, otherUserId],
    );
  });

  const makeList = async (
    owner: ListsActor,
    listType: "shopping" | "general" = "shopping",
    scope: "personal" | "family" = "personal",
  ) => {
    const list = await createList(
      db.db,
      owner,
      scope === "family"
        ? { ownerUserId: null, ownerFamilyId: owner.familyId }
        : { ownerUserId: owner.userId, ownerFamilyId: null },
      { scope, title: "List", listType },
    );
    return list.id;
  };

  const addItem = async (owner: ListsActor, listId: string, text: string) => {
    const outcome = await createListItem(db.db, owner, listId, { text });
    if (outcome.outcome !== "found") {
      throw new Error("item was not created");
    }
    return outcome.value;
  };

  const suggest = async (
    listId: string,
    q: string,
    options: { limit?: number; cursor?: string; as?: ListsActor } = {},
  ) => {
    const outcome = await listItemSuggestions(
      db.db,
      options.as ?? actor,
      listId,
      { q, limit: options.limit ?? 10 },
      options.cursor === undefined ? null : decodeSuggestionCursor(options.cursor),
    );
    if (outcome.outcome !== "found") {
      throw new Error("current list was not found");
    }
    return outcome.value;
  };

  const texts = (page: { items: readonly { text: string }[] }) =>
    page.items.map((item) => item.text);

  it("never mixes shopping and general lists", async () => {
    const current = await makeList(actor, "shopping");
    const shopping = await makeList(actor, "shopping");
    const general = await makeList(actor, "general");
    await addItem(actor, shopping, "Milk");
    await addItem(actor, general, "Milk powder for the dog");

    expect(texts(await suggest(current, "milk"))).toEqual(["Milk"]);
    const generalCurrent = await makeList(actor, "general");
    expect(texts(await suggest(generalCurrent, "milk"))).toEqual(["Milk powder for the dog"]);
  });

  it("uses own personal and family lists, and never another person's or another family's", async () => {
    const current = await makeList(actor);
    const own = await makeList(actor);
    const family = await makeList(familyActor, "shopping", "family");
    const strangerPersonal = await makeList(otherActor);
    const strangerFamily = await makeList(otherFamilyActor, "shopping", "family");
    await addItem(actor, own, "Apple own");
    await addItem(familyActor, family, "Apple family");
    await addItem(otherActor, strangerPersonal, "Apple stranger");
    await addItem(otherFamilyActor, strangerFamily, "Apple other family");

    const page = await suggest(current, "apple");

    expect(texts(page).sort()).toEqual(["Apple family", "Apple own"]);
  });

  it("uses a list shared with the caller and stops after the share is removed", async () => {
    const current = await makeList(actor);
    const theirs = await makeList(otherActor);
    await addItem(otherActor, theirs, "Bread shared");
    await shareList(db.db, otherActor, theirs, { sharedWithUserId: userId, accessType: "view" });

    expect(texts(await suggest(current, "bread"))).toEqual(["Bread shared"]);

    await removeListShare(db.db, otherActor, theirs, userId);

    expect(texts(await suggest(current, "bread"))).toEqual([]);
  });

  it("does not use a list that is shared with someone else", async () => {
    const current = await makeList(actor);
    const theirs = await makeList(otherActor);
    const thirdUserId = randomUUID();
    await db.admin.query(
      `INSERT INTO lists.user_directory (user_id, display_name, source_version) VALUES ($1, 'Third', 1)`,
      [thirdUserId],
    );
    await addItem(otherActor, theirs, "Cheese hidden");
    await shareList(db.db, otherActor, theirs, {
      sharedWithUserId: thirdUserId,
      accessType: "view",
    });

    expect(texts(await suggest(current, "cheese"))).toEqual([]);
  });

  it("skips trashed items and the items of trashed lists", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    const trashedList = await makeList(actor);
    const trashedItem = await addItem(actor, source, "Eggs trashed");
    await addItem(actor, source, "Eggs live");
    await addItem(actor, trashedList, "Eggs in trashed list");
    await trashListItem(db.db, actor, trashedItem.id);
    await trashList(db.db, actor, trashedList);

    expect(texts(await suggest(current, "eggs"))).toEqual(["Eggs live"]);
  });

  it("excludes the current list from the source and from the use count", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    await addItem(actor, current, "Rice");
    await addItem(actor, current, "Rice");
    await addItem(actor, source, "Rice");

    const page = await suggest(current, "ri");

    expect(page.items).toEqual([{ text: "Rice", useCount: 1 }]);
  });

  it("matches ignoring case, accents and repeated spaces", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    await addItem(actor, source, "Crème   Fraîche");

    expect(texts(await suggest(current, "  CREME fra"))).toEqual(["Crème   Fraîche"]);
  });

  it("puts prefix matches before contains matches", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    await addItem(actor, source, "Oat milk");
    await addItem(actor, source, "Oat milk");
    await addItem(actor, source, "Milk");

    expect(texts(await suggest(current, "mil"))).toEqual(["Milk", "Oat milk"]);
  });

  it("treats percent, underscore and backslash as literal text", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    await addItem(actor, source, "100% juice");
    await addItem(actor, source, "a_b");
    await addItem(actor, source, "axb");
    await addItem(actor, source, "back\\slash");

    expect(texts(await suggest(current, "%"))).toEqual(["100% juice"]);
    expect(texts(await suggest(current, "a_"))).toEqual(["a_b"]);
    expect(texts(await suggest(current, "k\\s"))).toEqual(["back\\slash"]);
  });

  it("de-duplicates across lists, counts visible items and shows the latest text", async () => {
    const current = await makeList(actor);
    const first = await makeList(actor);
    const second = await makeList(actor);
    const older = await addItem(actor, first, "milk");
    await addItem(actor, second, "Milk");
    await db.admin.query(
      "UPDATE lists.item SET updated_at = now() - interval '1 day' WHERE item_id = $1",
      [older.id],
    );

    const page = await suggest(current, "milk");

    expect(page.items).toEqual([{ text: "Milk", useCount: 2 }]);
  });

  it("ranks by use count, then by recency", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    await addItem(actor, source, "Bacon");
    const beans = await addItem(actor, source, "Beans");
    await addItem(actor, source, "Bread");
    await addItem(actor, source, "Bread");
    await db.admin.query(
      "UPDATE lists.item SET updated_at = now() + interval '1 day' WHERE item_id = $1",
      [beans.id],
    );

    expect(texts(await suggest(current, "b"))).toEqual(["Bread", "Beans", "Bacon"]);
  });

  it("pages to the end without duplicates or gaps", async () => {
    const current = await makeList(actor);
    const source = await makeList(actor);
    for (const text of ["Tea a", "Tea b", "Tea c", "Tea d", "Tea e"]) {
      await addItem(actor, source, text);
    }

    const first = await suggest(current, "tea", { limit: 2 });
    const second = await suggest(current, "tea", {
      limit: 2,
      cursor: first.nextCursor ?? "",
    });
    const third = await suggest(current, "tea", {
      limit: 2,
      cursor: second.nextCursor ?? "",
    });

    expect(first.nextCursor).not.toBeNull();
    expect(second.nextCursor).not.toBeNull();
    expect(third.nextCursor).toBeNull();
    expect(new Set([...texts(first), ...texts(second), ...texts(third)]).size).toBe(5);
  });

  it("answers not-found for an unknown, invisible or trashed current list", async () => {
    const mine = await makeList(actor);
    const theirs = await makeList(otherActor);
    await trashList(db.db, actor, mine);
    const query = { q: "a", limit: 10 };

    expect(await listItemSuggestions(db.db, actor, randomUUID(), query, null)).toEqual({
      outcome: "not-found",
    });
    expect(await listItemSuggestions(db.db, actor, theirs, query, null)).toEqual({
      outcome: "not-found",
    });
    expect(await listItemSuggestions(db.db, actor, mine, query, null)).toEqual({
      outcome: "not-found",
    });
  });

  it("lets a view sharee of the current list ask for suggestions", async () => {
    const theirs = await makeList(otherActor);
    const mine = await makeList(actor);
    await addItem(actor, mine, "Salt mine");
    await shareList(db.db, otherActor, theirs, { sharedWithUserId: userId, accessType: "view" });

    expect(texts(await suggest(theirs, "salt"))).toEqual(["Salt mine"]);
  });
});
