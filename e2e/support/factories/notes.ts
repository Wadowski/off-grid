// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext, APIResponse } from "@playwright/test";
import { bearer } from "../family-sessions.js";
import type { JsonResponse, Session } from "./instance-admin.js";
import type { NoteListEntry, NoteQuery, NoteTagCountEntry } from "./types.js";

const FAMILY_HEADER = "x-offgrid-family-id";

export const headersFor = (session: Session, familyId?: string | null): Record<string, string> =>
  familyId ? { ...bearer(session), [FAMILY_HEADER]: familyId } : bearer(session);

export const toJsonResponse = async (
  response: Awaited<ReturnType<APIRequestContext["get"]>>,
): Promise<JsonResponse> => ({
  status: response.status(),
  body: await response.json().catch(() => undefined),
});

export const createNoteAs = async (
  api: APIRequestContext,
  session: Session,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post("/api/notes", {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const getNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get(`/api/notes/${noteId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const patchNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/notes/${noteId}`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const listNotesResponseAs = (
  api: APIRequestContext,
  session: Session,
  query: NoteQuery,
  familyId?: string | null,
): Promise<APIResponse> =>
  api.get("/api/notes", {
    headers: headersFor(session, familyId),
    params: query,
    failOnStatusCode: false,
  });

export const listNotesAs = async (
  api: APIRequestContext,
  session: Session,
  query: NoteQuery,
  familyId?: string | null,
): Promise<NoteListEntry[]> => {
  const response = await listNotesResponseAs(api, session, query, familyId);
  const body = (await response.json()) as { items: NoteListEntry[] };
  return body.items;
};

export const setNoteFlagAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  flagPath: "pin" | "archive",
  on: boolean,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.fetch(`/api/notes/${noteId}/${flagPath}`, {
      method: on ? "PUT" : "DELETE",
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const trashNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/notes/${noteId}/trash`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const restoreNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/notes/${noteId}/restore`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const purgeNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/notes/${noteId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const listNoteTrashAs = async (
  api: APIRequestContext,
  session: Session,
  familyId?: string | null,
): Promise<NoteListEntry[]> => {
  const response = await api.get("/api/notes/trash", {
    headers: headersFor(session, familyId),
    failOnStatusCode: false,
  });
  if (!response.ok()) {
    throw new Error(`listing the note trash failed with status ${response.status()}`);
  }
  const body = (await response.json()) as { items: NoteListEntry[] };
  return body.items;
};

export const listNoteTagsAs = async (
  api: APIRequestContext,
  session: Session,
  query: NoteQuery,
  familyId?: string | null,
): Promise<NoteTagCountEntry[]> => {
  const response = await api.get("/api/notes/tags", {
    headers: headersFor(session, familyId),
    params: query,
    failOnStatusCode: false,
  });
  if (!response.ok()) {
    throw new Error(`listing the note tags failed with status ${response.status()}`);
  }
  const body = (await response.json()) as { tags: NoteTagCountEntry[] };
  return body.tags;
};

export const toggleNoteTodoAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  index: number,
  data: { checked: boolean; expectedVersion: number },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.put(`/api/notes/${noteId}/todos/${index}`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const setNoteTodoAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  dueOn: string | null,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.put(`/api/notes/${noteId}/todo`, {
      headers: headersFor(session, familyId),
      data: { dueOn },
      failOnStatusCode: false,
    }),
  );
