// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { ApiError, createApiClient, createNotesClient } from "./index.js";

const BASE_URL = "http://localhost:3000/api";
const NOTE_ID = "3b8a6f2e-1c4d-4e7a-9b5f-0a1b2c3d4e5f";
const FAMILY_ID = "7c2e9d1b-4a6f-4b8e-9c3d-2f1a0b9e8d7c";
const USER_ID = "2e3f4a5b-6c7d-4e8f-9a0b-1c2d3e4f5a6b";
const TIMESTAMP = "2026-01-02T03:04:05.000Z";
const FOLDER_ID = "9d8c7b6a-5f4e-4d3c-8b2a-1f0e9d8c7b6a";

const FOLDER = {
  id: FOLDER_ID,
  ownerUserId: USER_ID,
  ownerFamilyId: null,
  parentId: null,
  name: "Recipes",
  noteCount: 0,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  deletedAt: null,
};

const NOTE = {
  id: NOTE_ID,
  ownerUserId: USER_ID,
  ownerFamilyId: null,
  folderId: null,
  title: "Gift ideas",
  content: "Wooden spoon",
  color: null,
  pinned: false,
  archived: false,
  todo: false,
  todoDueOn: null,
  deletedAt: null,
  version: 1,
  tags: [],
  openTodoCount: 0,
  totalTodoCount: 0,
  access: "manage",
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

const SHARE = {
  noteId: NOTE_ID,
  sharedWithUserId: USER_ID,
  sharedWithDisplayName: "Ben",
  accessType: "view",
  sharedByUserId: FAMILY_ID,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
};

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

const notesWith = (body: unknown, status = 200) => {
  const transport = vi
    .fn<typeof fetch>()
    .mockImplementation(async () => jsonResponse(body, status));
  const client = createApiClient({ baseUrl: BASE_URL, fetch: transport });
  return { notes: createNotesClient(client), transport };
};

const requestOf = (transport: ReturnType<typeof vi.fn<typeof fetch>>, index = 0) => {
  const call = transport.mock.calls[index];
  if (call === undefined) {
    throw new Error("no request was made");
  }
  const [url, init] = call;
  return { url: String(url), init: init ?? {} };
};

describe("createNotesClient", () => {
  it("creates a note with a POST to the notes path and the family header", async () => {
    const { notes, transport } = notesWith(NOTE, 201);

    const created = await notes.createNote({ scope: "family", title: "Gift ideas" }, FAMILY_ID);

    expect(created).toMatchObject({ id: NOTE_ID, version: 1 });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes`);
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("reads a note by its id without a family header when none is given", async () => {
    const { notes, transport } = notesWith(NOTE);

    await notes.getNote(NOTE_ID);

    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}`);
    expect(init.method).toBe("GET");
    expect(new Headers(init.headers).has("x-offgrid-family-id")).toBe(false);
  });

  it("lists the people who can be mentioned in a note with a GET to its mentionables path", async () => {
    const mentionable = { userId: "33333333-3333-4333-8333-333333333333", displayName: "Ben" };
    const { notes, transport } = notesWith({ users: [mentionable] });

    await expect(notes.listNoteMentionables(NOTE_ID)).resolves.toEqual({ users: [mentionable] });

    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/mentionables`);
    expect(init.method).toBe("GET");
  });

  it("saves a note with the expected version in a PATCH", async () => {
    const { notes, transport } = notesWith({ ...NOTE, version: 2, content: "Lamp" });

    const saved = await notes.updateNote(NOTE_ID, { expectedVersion: 1, content: "Lamp" });

    expect(saved).toMatchObject({ version: 2, content: "Lamp" });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}`);
    expect(init.method).toBe("PATCH");
    expect(JSON.parse(String(init.body))).toEqual({ expectedVersion: 1, content: "Lamp" });
  });

  it("maps a 409 version conflict to an ApiError whose body carries the current version", async () => {
    const conflict = {
      code: "VERSION_CONFLICT",
      message: "The note was changed in the meantime.",
      currentVersion: 3,
    };
    const { notes } = notesWith(conflict, 409);

    const error = await notes
      .updateNote(NOTE_ID, { expectedVersion: 1, title: "Lamp" })
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 409, code: "VERSION_CONFLICT" });
    expect((error as ApiError).body).toEqual(conflict);
  });

  it("sends the list options as query parameters, repeating the tag", async () => {
    const { notes, transport } = notesWith({ items: [], nextCursor: null, total: 0 });

    await notes.listNotes(
      {
        scope: "family",
        tag: ["food", "weekend"],
        pinned: true,
        sort: "created",
        direction: "asc",
        limit: 20,
      },
      FAMILY_ID,
    );

    const { url, init } = requestOf(transport);
    const parsed = new URL(url);
    expect(parsed.pathname).toBe("/api/notes");
    expect(parsed.searchParams.get("scope")).toBe("family");
    expect(parsed.searchParams.getAll("tag")).toEqual(["food", "weekend"]);
    expect(parsed.searchParams.get("pinned")).toBe("true");
    expect(parsed.searchParams.get("sort")).toBe("created");
    expect(parsed.searchParams.get("direction")).toBe("asc");
    expect(parsed.searchParams.get("limit")).toBe("20");
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("sends the search text as the q query parameter", async () => {
    const { notes, transport } = notesWith({ items: [], nextCursor: null, total: 0 });

    await notes.listNotes({ q: "zażółć gęślą" });

    const { url } = requestOf(transport);
    expect(new URL(url).searchParams.get("q")).toBe("zażółć gęślą");
  });

  it("passes the abort signal on the list request", async () => {
    const { notes, transport } = notesWith({ items: [], nextCursor: null, total: 0 });
    const controller = new AbortController();

    await notes.listNotes({ q: "dentist" }, undefined, controller.signal);

    expect(requestOf(transport).init.signal).toBe(controller.signal);
  });

  it("toggles a checklist item with a PUT to its todo path and returns the parsed note", async () => {
    const { notes, transport } = notesWith({ ...NOTE, version: 2 });

    const toggled = await notes.toggleNoteTodo(NOTE_ID, 3, { checked: true, expectedVersion: 1 });

    expect(toggled).toMatchObject({ id: NOTE_ID, version: 2 });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/todos/3`);
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual({ checked: true, expectedVersion: 1 });
  });

  it("surfaces a 409 on a checklist toggle as an ApiError carrying the conflict code", async () => {
    const { notes } = notesWith(
      {
        code: "VERSION_CONFLICT",
        message: "The note was changed in the meantime.",
        currentVersion: 4,
      },
      409,
    );

    await expect(
      notes.toggleNoteTodo(NOTE_ID, 0, { checked: false, expectedVersion: 1 }),
    ).rejects.toMatchObject({ status: 409, code: "VERSION_CONFLICT" });
  });

  it("pins and unpins with PUT and DELETE on the pin path", async () => {
    const { notes, transport } = notesWith({ ...NOTE, pinned: true, version: 2 });

    await notes.pinNote(NOTE_ID);
    await notes.unpinNote(NOTE_ID);

    expect(requestOf(transport, 0)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/pin`,
      init: { method: "PUT" },
    });
    expect(requestOf(transport, 1)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/pin`,
      init: { method: "DELETE" },
    });
  });

  it("sets and clears the to-do flag with PUT and DELETE on the to-do flag path", async () => {
    const { notes, transport } = notesWith({ ...NOTE, todo: true, todoDueOn: "2026-12-20" });

    await notes.setNoteTodo(NOTE_ID, { dueOn: "2026-12-20" }, FAMILY_ID);
    await notes.clearNoteTodo(NOTE_ID, FAMILY_ID);

    const set = requestOf(transport, 0);
    expect(set).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/todo`,
      init: { method: "PUT" },
    });
    expect(new Headers(set.init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
    expect(JSON.parse(String(set.init.body))).toEqual({ dueOn: "2026-12-20" });
    expect(requestOf(transport, 1)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/todo`,
      init: { method: "DELETE" },
    });
  });

  it("lists the to-do notes with the todo filter", async () => {
    const { notes, transport } = notesWith({ items: [], nextCursor: null, total: 0 });

    await notes.listNotes({ todo: true, sort: "updated" });

    expect(new URL(requestOf(transport).url).searchParams.get("todo")).toBe("true");
  });

  it("archives and unarchives with PUT and DELETE on the archive path", async () => {
    const { notes, transport } = notesWith({ ...NOTE, archived: true, version: 2 });

    await notes.archiveNote(NOTE_ID);
    await notes.unarchiveNote(NOTE_ID);

    expect(requestOf(transport, 0)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/archive`,
      init: { method: "PUT" },
    });
    expect(requestOf(transport, 1)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/archive`,
      init: { method: "DELETE" },
    });
  });

  it("moves a note with a POST to the move path and the family header", async () => {
    const { notes, transport } = notesWith({ note: NOTE, crossOwnerNotice: false });

    const moved = await notes.moveNote(NOTE_ID, { scope: "family", folderId: null }, FAMILY_ID);

    expect(moved).toMatchObject({ crossOwnerNotice: false, note: { id: NOTE_ID } });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/move`);
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("lists note folders with the scope and trashed query", async () => {
    const { notes, transport } = notesWith({ items: [] });

    await notes.listNoteFolders({ scope: "personal", trashed: true });

    expect(requestOf(transport)).toMatchObject({
      url: `${BASE_URL}/note-folders?scope=personal&trashed=true`,
      init: { method: "GET" },
    });
  });

  it("lists note tags with the scope and folder query and the family header", async () => {
    const { notes, transport } = notesWith({ tags: [{ tag: "recipes", count: 2 }] });

    const tags = await notes.listNoteTags({ scope: "family", folderId: FOLDER_ID }, FAMILY_ID);

    expect(tags).toEqual({ tags: [{ tag: "recipes", count: 2 }] });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/tags?scope=family&folderId=${FOLDER_ID}`);
    expect(init.method).toBe("GET");
    expect(new Headers(init.headers).get("x-offgrid-family-id")).toBe(FAMILY_ID);
  });

  it("creates, renames, restores and moves folders on the folder paths", async () => {
    const transport = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(FOLDER, 201))
      .mockResolvedValueOnce(jsonResponse(FOLDER))
      .mockResolvedValueOnce(jsonResponse(FOLDER))
      .mockResolvedValueOnce(jsonResponse({ folder: FOLDER, crossOwnerNotice: false }));
    const notes = createNotesClient(createApiClient({ baseUrl: BASE_URL, fetch: transport }));

    await notes.createNoteFolder({ scope: "personal", parentId: null, name: "Recipes" });
    await notes.renameNoteFolder(FOLDER_ID, { name: "Dinners" });
    await notes.restoreNoteFolder(FOLDER_ID);
    await notes.moveNoteFolder(FOLDER_ID, { scope: "personal", parentId: null });

    expect(requestOf(transport, 0)).toMatchObject({
      url: `${BASE_URL}/note-folders`,
      init: { method: "POST" },
    });
    expect(requestOf(transport, 1)).toMatchObject({
      url: `${BASE_URL}/note-folders/${FOLDER_ID}`,
      init: { method: "PATCH" },
    });
    expect(requestOf(transport, 2)).toMatchObject({
      url: `${BASE_URL}/note-folders/${FOLDER_ID}/restore`,
      init: { method: "POST" },
    });
    expect(requestOf(transport, 3)).toMatchObject({
      url: `${BASE_URL}/note-folders/${FOLDER_ID}/move`,
      init: { method: "POST" },
    });
  });

  it("trashes and restores with POST on the trash and restore paths", async () => {
    const { notes, transport } = notesWith({
      ...NOTE,
      deletedAt: "2026-12-08T10:00:00.000Z",
      version: 2,
    });

    await notes.trashNote(NOTE_ID);
    await notes.restoreNote(NOTE_ID);

    expect(requestOf(transport, 0)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/trash`,
      init: { method: "POST" },
    });
    expect(requestOf(transport, 1)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}/restore`,
      init: { method: "POST" },
    });
  });

  it("trashes a folder with a DELETE and returns nothing", async () => {
    const transport = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => new Response(null, { status: 204 }));
    const notes = createNotesClient(createApiClient({ baseUrl: BASE_URL, fetch: transport }));

    const result = await notes.trashNoteFolder(FOLDER_ID);

    expect(result).toBeUndefined();
    expect(requestOf(transport)).toMatchObject({
      url: `${BASE_URL}/note-folders/${FOLDER_ID}`,
      init: { method: "DELETE" },
    });
  });

  it("purges a trashed note with DELETE on the note path", async () => {
    const { notes, transport } = notesWith(NOTE);

    await notes.purgeNote(NOTE_ID);

    expect(requestOf(transport)).toMatchObject({
      url: `${BASE_URL}/notes/${NOTE_ID}`,
      init: { method: "DELETE" },
    });
  });

  it("lists the trash with its cursor and limit on the trash path", async () => {
    const { notes, transport } = notesWith({ items: [], nextCursor: null, total: 0 });

    await notes.listNoteTrash({ cursor: "abc", limit: 20 });

    const parsed = new URL(requestOf(transport).url);
    expect(parsed.pathname).toBe("/api/notes/trash");
    expect(parsed.searchParams.get("cursor")).toBe("abc");
    expect(parsed.searchParams.get("limit")).toBe("20");
  });

  it("lists the shares of a note with a GET", async () => {
    const { notes, transport } = notesWith({ shares: [SHARE] });

    const list = await notes.listNoteShares(NOTE_ID);

    expect(list.shares).toHaveLength(1);
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/shares`);
    expect(init.method).toBe("GET");
  });

  it("shares a note with a POST carrying the person and the level", async () => {
    const { notes, transport } = notesWith(SHARE, 201);

    const share = await notes.shareNote(NOTE_ID, { sharedWithUserId: USER_ID, accessType: "view" });

    expect(share).toMatchObject({ sharedWithUserId: USER_ID, accessType: "view" });
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/shares`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      sharedWithUserId: USER_ID,
      accessType: "view",
    });
  });

  it("changes the level of a share with a PATCH on the share path", async () => {
    const { notes, transport } = notesWith({ ...SHARE, accessType: "edit" });

    const share = await notes.updateNoteShare(NOTE_ID, USER_ID, { accessType: "edit" });

    expect(share.accessType).toBe("edit");
    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/shares/${USER_ID}`);
    expect(init.method).toBe("PATCH");
  });

  it("removes a share with a DELETE and returns nothing", async () => {
    const { notes, transport } = notesWith(undefined, 204);

    await expect(notes.removeNoteShare(NOTE_ID, USER_ID)).resolves.toBeUndefined();

    const { url, init } = requestOf(transport);
    expect(url).toBe(`${BASE_URL}/notes/${NOTE_ID}/shares/${USER_ID}`);
    expect(init.method).toBe("DELETE");
  });

  it("lists the notes shared with the person with a GET", async () => {
    const { notes, transport } = notesWith({ groups: [] });

    const list = await notes.listSharedWithMe();

    expect(list).toEqual({ groups: [] });
    expect(requestOf(transport).url).toBe(`${BASE_URL}/notes/shared-with-me`);
  });

  it("lists the people to share with and sends the query and cursor", async () => {
    const { notes, transport } = notesWith({ users: [], nextCursor: null });

    await notes.listNoteShareTargets({ query: "an", limit: 5, cursor: "abc" });

    expect(requestOf(transport).url).toBe(
      `${BASE_URL}/notes/share-targets?query=an&limit=5&cursor=abc`,
    );
  });
});
