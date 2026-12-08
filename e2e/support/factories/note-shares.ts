// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";
import type { SharedNotesGroupEntry } from "./types.js";

export type ShareLevel = "view" | "edit";

export const shareNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  data: { sharedWithUserId: string; accessType: ShareLevel },
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/notes/${noteId}/shares`, {
      headers: headersFor(session),
      data,
      failOnStatusCode: false,
    }),
  );

export const updateNoteShareAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  sharedWithUserId: string,
  accessType: ShareLevel,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/notes/${noteId}/shares/${sharedWithUserId}`, {
      headers: headersFor(session),
      data: { accessType },
      failOnStatusCode: false,
    }),
  );

export const removeNoteShareAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  sharedWithUserId: string,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/notes/${noteId}/shares/${sharedWithUserId}`, {
      headers: headersFor(session),
      failOnStatusCode: false,
    }),
  );

export const listNoteSharesAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get(`/api/notes/${noteId}/shares`, {
      headers: headersFor(session),
      failOnStatusCode: false,
    }),
  );

export const listSharedWithMeAs = async (
  api: APIRequestContext,
  session: Session,
): Promise<SharedNotesGroupEntry[]> => {
  const response = await api.get("/api/notes/shared-with-me", {
    headers: headersFor(session),
    failOnStatusCode: false,
  });
  if (!response.ok()) {
    throw new Error(`listing the shared notes failed with status ${response.status()}`);
  }
  const body = (await response.json()) as { groups: SharedNotesGroupEntry[] };
  return body.groups;
};
