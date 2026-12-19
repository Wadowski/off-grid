// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { linkableKinds } from "@offgrid/contracts";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startRelationsTestDatabase } from "../../../test/start-relations-test-database.js";
import type { RelationsTestDatabase } from "../../../test/types.js";
import type { ActingContext, ResolvedLinkEnd } from "../../types.js";
import { setLinkContext } from "../cross-entity-links/set-link-context.js";
import { linkKindAdapters } from "./link-kind-adapters.js";

const owner = randomUUID();
const stranger = randomUUID();
const sharee = randomUUID();
const ownerActing: ActingContext = { userId: owner, familyId: null };
const strangerActing: ActingContext = { userId: stranger, familyId: null };
const shareeActing: ActingContext = { userId: sharee, familyId: null };

describe("link kind adapter registry", () => {
  it("has exactly one well-formed adapter for every contracts kind", () => {
    const registered = Object.keys(linkKindAdapters).sort();
    expect(registered).toEqual(linkableKinds.map((kind) => kind.type).sort());
    for (const kind of linkableKinds) {
      const adapter = linkKindAdapters[kind.type];
      expect(adapter.type).toBe(kind.type);
      expect(typeof adapter.endGovernsLinks).toBe("boolean");
      expect(typeof adapter.resolveEnds).toBe("function");
    }
  });
});

describe("link kind adapter conformance", { timeout: 120_000 }, () => {
  let db: RelationsTestDatabase;

  beforeAll(async () => {
    db = await startRelationsTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  });

  beforeEach(async () => {
    await db.reset();
  });

  const resolveAs = (
    acting: ActingContext,
    kind: keyof typeof linkKindAdapters,
    entityId: string,
  ): Promise<ResolvedLinkEnd[]> =>
    db.db.$transaction(async (tx) => {
      await setLinkContext(tx, acting);
      return linkKindAdapters[kind].resolveEnds(tx, acting, [entityId]);
    });

  const seedCalendarEvent = async (id: string) => {
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version)
       VALUES ('calendar-event', $1, $2, 'Plan week', 1)`,
      [id, owner],
    );
  };
  const trashCalendarEvent = (id: string) =>
    db.admin.query(
      "UPDATE relations.linkable_entity SET is_removed = true WHERE entity_type = 'calendar-event' AND entity_id = $1",
      [id],
    );

  const seedFile = async (id: string) => {
    await db.admin.query(
      `INSERT INTO relations.linkable_file (file_id, family_id, user_id, drive_id, parent_id, is_folder, name, deleted_at, source_version)
       VALUES ($1, NULL, $2, $3, NULL, false, 'Photo.jpg', NULL, 1)`,
      [id, owner, randomUUID()],
    );
  };
  const trashFile = (id: string) =>
    db.admin.query("UPDATE relations.linkable_file SET deleted_at = now() WHERE file_id = $1", [
      id,
    ]);

  const seedNote = async (id: string) => {
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version, links_governed_by_end)
       VALUES ('note', $1, $2, 'Plan', 1, true)`,
      [id, owner],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, user_id, access_type, source_version)
       VALUES ('note', $1, $2, $3, 'view', 1)`,
      [id, sharee, owner],
    );
  };
  const trashNote = (id: string) =>
    db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = now() WHERE entity_type = 'note' AND entity_id = $1",
      [id],
    );

  const seedList = async (id: string) => {
    await db.admin.query(
      `INSERT INTO relations.linkable_entity (entity_type, entity_id, user_id, title, source_version, links_governed_by_end)
       VALUES ('list', $1, $2, 'Groceries', 1, true)`,
      [id, owner],
    );
    await db.admin.query(
      `INSERT INTO relations.linkable_entity_grant (entity_type, entity_id, grantee_user_id, user_id, access_type, source_version)
       VALUES ('list', $1, $2, $3, 'view', 1)`,
      [id, sharee, owner],
    );
  };
  const trashList = (id: string) =>
    db.admin.query(
      "UPDATE relations.linkable_entity SET deleted_at = now() WHERE entity_type = 'list' AND entity_id = $1",
      [id],
    );

  const cases = [
    {
      kind: "calendar-event" as const,
      governs: false,
      seed: seedCalendarEvent,
      trash: trashCalendarEvent,
      sharedAccess: undefined,
    },
    {
      kind: "file" as const,
      governs: false,
      seed: seedFile,
      trash: trashFile,
      sharedAccess: undefined,
    },
    {
      kind: "list" as const,
      governs: true,
      seed: seedList,
      trash: trashList,
      sharedAccess: "read" as const,
    },
    {
      kind: "note" as const,
      governs: true,
      seed: seedNote,
      trash: trashNote,
      sharedAccess: "read" as const,
    },
  ];

  it("has a conformance case for every registered kind", () => {
    expect(cases.map((testCase) => testCase.kind).sort()).toEqual(
      Object.keys(linkKindAdapters).sort(),
    );
  });

  for (const testCase of cases) {
    describe(testCase.kind, () => {
      it("declares the link governance the policies expect", () => {
        expect(linkKindAdapters[testCase.kind].endGovernsLinks).toBe(testCase.governs);
      });

      it("shows a live end to its owner with write access", async () => {
        const id = randomUUID();
        await testCase.seed(id);

        const ends = await resolveAs(ownerActing, testCase.kind, id);

        expect(ends).toHaveLength(1);
        expect(ends[0]).toMatchObject({ entityType: testCase.kind, entityId: id, access: "write" });
      });

      it("hides the end from a stranger", async () => {
        const id = randomUUID();
        await testCase.seed(id);

        expect(await resolveAs(strangerActing, testCase.kind, id)).toEqual([]);
      });

      it("hides a trashed or removed end from its owner", async () => {
        const id = randomUUID();
        await testCase.seed(id);
        await testCase.trash(id);

        expect(await resolveAs(ownerActing, testCase.kind, id)).toEqual([]);
      });

      it("gives a sharee the access the sharing declares", async () => {
        const id = randomUUID();
        await testCase.seed(id);

        const ends = await resolveAs(shareeActing, testCase.kind, id);

        if (testCase.sharedAccess === undefined) {
          expect(ends).toEqual([]);
        } else {
          expect(ends).toMatchObject([{ entityId: id, access: testCase.sharedAccess }]);
        }
      });
    });
  }
});
