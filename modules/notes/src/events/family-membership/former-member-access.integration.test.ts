// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomUUID } from "node:crypto";
import { familyMemberAddedV1, familyMemberRemovedV1 } from "@offgrid/contracts";
import { createEventBus, publishOwnedEvent, withTransaction } from "@offgrid/event-bus";
import { createMemoryErrorSink } from "@offgrid/observability";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readAsUser } from "../../application/read-as-user.js";
import { createNote } from "../../application/notes/create-note.js";
import { getNote } from "../../application/notes/get-note.js";
import { listNotes } from "../../application/notes/list-notes.js";
import { updateNote } from "../../application/notes/update-note.js";
import { seedFamilyMember } from "../../../test/seed-family-member.js";
import { truncateOutbox } from "../../../test/truncate-outbox.js";
import { startNotesTestDatabase } from "../../../test/start-notes-test-database.js";
import type { NotesTestDatabase } from "../../../test/types.js";
import type { NoteListQuery, NotesActor, NoteOwner } from "../../types.js";
import { registerFamilyMembershipSubscribers } from "./register-family-membership-subscribers.js";

describe("former member access to family notes", { timeout: 60_000 }, () => {
  let db: NotesTestDatabase;
  const annaId = randomUUID();
  const benId = randomUUID();
  const familyId = randomUUID();
  const annaInFamily: NotesActor = { userId: annaId, familyId };
  const benInFamily: NotesActor = { userId: benId, familyId };
  const benAfterLeave: NotesActor = { userId: benId, familyId: null };
  const familyOwner: NoteOwner = { ownerUserId: null, ownerFamilyId: familyId };

  beforeAll(async () => {
    db = await startNotesTestDatabase();
  }, 120_000);

  afterAll(async () => {
    await db.stop();
  }, 120_000);

  beforeEach(async () => {
    await db.reset();
    await truncateOutbox(db.admin);
    await seedFamilyMember(db.admin, familyId, annaId, true);
  });

  const publishJoin = () =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberAddedV1,
        { familyId, sourceVersion: 1 },
        { userId: benId, role: "member" },
      ),
    );

  const publishLeave = () =>
    withTransaction(db.pool, (client) =>
      publishOwnedEvent(
        client,
        familyMemberRemovedV1,
        { familyId, sourceVersion: 2 },
        { userId: benId },
      ),
    );

  const deliverEvents = async (): Promise<void> => {
    const bus = createEventBus({
      pool: db.pool,
      errorSink: createMemoryErrorSink(),
      retryDelayMs: () => 0,
    });
    registerFamilyMembershipSubscribers({ eventBus: bus, db: db.db });
    await bus.deliverPending();
  };

  const seedFamilyNote = async (): Promise<string> => {
    const outcome = await createNote(db.db, annaInFamily, familyOwner, {
      scope: "family",
      folderId: null,
      title: "Weekly menu",
      content: "Pasta #weekly",
      color: null,
    });
    if (outcome.outcome !== "found") {
      throw new Error("seed note was not created");
    }
    await db.admin.query(
      "INSERT INTO notes.note_mention (note_id, mentioned_user_id, family_id, user_id) VALUES ($1, $2, $3, NULL)",
      [outcome.value.id, benId, familyId],
    );
    return outcome.value.id;
  };

  const visibleQuery: NoteListQuery = {
    limit: 50,
    sort: "updated",
    direction: "desc",
    archived: false,
  };

  const mentionsAndTagsSeenBy = (actor: NotesActor, noteId: string) =>
    readAsUser(db.db, actor, async (tx) => ({
      mentions: await tx.notesNoteMention.findMany({ where: { noteId } }),
      tags: await tx.notesNoteTag.findMany({ where: { noteId } }),
    }));

  it("lets a member read the family note before the leave is delivered", async () => {
    await publishJoin();
    await deliverEvents();
    const noteId = await seedFamilyNote();

    expect(await getNote(db.db, benInFamily, noteId)).toMatchObject({
      outcome: "found",
      value: { id: noteId, access: "edit" },
    });
  });

  it("hides the family note and drops it from the list once the leave is delivered", async () => {
    await publishJoin();
    await deliverEvents();
    const noteId = await seedFamilyNote();

    await publishLeave();
    await deliverEvents();

    expect(await getNote(db.db, benAfterLeave, noteId)).toEqual({ outcome: "not-found" });
    expect(await listNotes(db.db, benAfterLeave, visibleQuery)).toMatchObject({
      outcome: "found",
      value: { items: [] },
    });
  });

  it("refuses an update of the family note once the leave is delivered", async () => {
    await publishJoin();
    await deliverEvents();
    const noteId = await seedFamilyNote();
    await publishLeave();
    await deliverEvents();

    expect(
      await updateNote(db.db, benAfterLeave, noteId, { expectedVersion: 1, content: "Soup" }),
    ).toEqual({ outcome: "not-found" });
  });

  it("reads no mention or tag rows of the family note once the leave is delivered", async () => {
    await publishJoin();
    await deliverEvents();
    const noteId = await seedFamilyNote();
    expect(await mentionsAndTagsSeenBy(benInFamily, noteId)).toMatchObject({
      mentions: [{ noteId, mentionedUserId: benId }],
      tags: [{ noteId, tag: "weekly" }],
    });

    await publishLeave();
    await deliverEvents();

    expect(await mentionsAndTagsSeenBy(benAfterLeave, noteId)).toEqual({ mentions: [], tags: [] });
  });
});
