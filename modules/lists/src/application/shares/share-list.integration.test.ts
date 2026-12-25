// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startListsTestDatabase } from "../../../test/start-lists-test-database.js";
import type { ListsTestDatabase } from "../../../test/types.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { createList } from "../create-list.js";
import { updateList } from "../update-list.js";
import { listSharedWithMe } from "./list-shared-with-me.js";
import { listListShares } from "./list-list-shares.js";
import { listListShareTargets } from "./list-share-targets.js";
import { removeListShare } from "./remove-list-share.js";
import { shareList } from "./share-list.js";
import { updateListShare } from "./update-list-share.js";

describe(
  "shareList, updateListShare, removeListShare and the shared-with-me list",
  { timeout: 60_000 },
  () => {
    let db: ListsTestDatabase;
    const owner = randomUUID();
    const sharee = randomUUID();
    const stranger = randomUUID();
    const ownerActor = { userId: owner, familyId: null };
    const shareeActor = { userId: sharee, familyId: null };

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

    const createPersonalList = () =>
      createList(
        db.db,
        ownerActor,
        { ownerUserId: owner, ownerFamilyId: null },
        { scope: "personal", title: "Groceries", listType: "shopping" },
      );

    it("creates a view share with an active person and reports it as created", async () => {
      const list = await createPersonalList();

      const outcome = await shareList(db.db, ownerActor, list.id, {
        sharedWithUserId: sharee,
        accessType: "view",
      });

      expect(outcome).toMatchObject({
        outcome: "created",
        value: {
          listId: list.id,
          sharedWithUserId: sharee,
          sharedWithDisplayName: "Sharee",
          accessType: "view",
        },
      });
    });

    it("reports the same share again as unchanged and a new access as changed", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

      const same = await shareList(db.db, ownerActor, list.id, {
        sharedWithUserId: sharee,
        accessType: "view",
      });
      const changed = await shareList(db.db, ownerActor, list.id, {
        sharedWithUserId: sharee,
        accessType: "edit",
      });

      expect(same.outcome).toBe("unchanged");
      expect(changed).toMatchObject({ outcome: "changed", value: { accessType: "edit" } });
    });

    it("refuses to share with the owner, the caller or an unknown person with one fixed outcome", async () => {
      const list = await createPersonalList();
      const unknown = randomUUID();

      for (const target of [owner, unknown]) {
        await expect(
          shareList(db.db, ownerActor, list.id, { sharedWithUserId: target, accessType: "view" }),
        ).resolves.toEqual({ outcome: "target-refused" });
      }
    });

    it("does not let a sharee share the list on", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "edit" });

      const outcome = await shareList(db.db, shareeActor, list.id, {
        sharedWithUserId: stranger,
        accessType: "view",
      });

      expect(outcome).toEqual({ outcome: "forbidden" });
    });

    it("returns the shares to the owner and refuses them to the sharee", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

      const asOwner = await listListShares(db.db, ownerActor, list.id);
      const asSharee = await listListShares(db.db, shareeActor, list.id);

      expect(asOwner).toMatchObject({
        outcome: "found",
        value: [{ sharedWithDisplayName: "Sharee" }],
      });
      expect(asSharee).toEqual({ outcome: "forbidden" });
    });

    it("lets the sharee leave, and refuses a view sharee a change of access", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

      const changed = await updateListShare(db.db, shareeActor, list.id, sharee, "edit");
      const left = await removeListShare(db.db, shareeActor, list.id, sharee);

      expect(changed).toEqual({ outcome: "forbidden" });
      expect(left).toEqual({ outcome: "removed" });
    });

    it("lists the live lists shared with the sharee, grouped by the sharer", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });

      const groups = await listSharedWithMe(db.db, shareeActor);

      expect(groups).toMatchObject([
        {
          sharedByDisplayName: "Owner",
          lists: [{ id: list.id, title: "Groceries", accessType: "view" }],
        },
      ]);
    });

    it("returns the stored mentions of a shared list", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });
      await updateList(db.db, ownerActor, list.id, {
        title: "Trip with @Sharee",
        expectedVersion: list.version,
      });

      const groups = await listSharedWithMe(db.db, shareeActor);

      expect(groups[0]?.lists[0]?.mentions).toEqual([{ userId: sharee, displayName: "Sharee" }]);
    });

    it("hides a trashed list from the sharee and from the shared-with-me list", async () => {
      const list = await createPersonalList();
      await shareList(db.db, ownerActor, list.id, { sharedWithUserId: sharee, accessType: "view" });
      await db.admin.query("UPDATE lists.list SET deleted_at = now() WHERE list_id = $1", [
        list.id,
      ]);

      expect(await listSharedWithMe(db.db, shareeActor)).toEqual([]);
    });

    it("pages the share picker by display name and never offers the caller", async () => {
      const page = await listListShareTargets(db.db, ownerActor, { limit: 1 });

      expect(page).toMatchObject({
        outcome: "found",
        value: { users: [{ displayName: "Sharee" }], nextCursor: expect.any(String) },
      });
    });
  },
);
