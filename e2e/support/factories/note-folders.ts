// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";

export const createNoteFolderAs = async (
  api: APIRequestContext,
  session: Session,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post("/api/note-folders", {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const listNoteFoldersAs = async (
  api: APIRequestContext,
  session: Session,
  familyId?: string | null,
): Promise<{ id: string; name: string; parentId: string | null }[]> => {
  const response = await api.get("/api/note-folders", {
    headers: headersFor(session, familyId),
    params: { scope: familyId ? "family" : "personal" },
    failOnStatusCode: false,
  });
  const body = (await response.json()) as {
    items: { id: string; name: string; parentId: string | null }[];
  };
  return body.items;
};

export const moveNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/notes/${noteId}/move`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const moveNoteFolderAs = async (
  api: APIRequestContext,
  session: Session,
  folderId: string,
  data: Record<string, unknown>,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/note-folders/${folderId}/move`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );
