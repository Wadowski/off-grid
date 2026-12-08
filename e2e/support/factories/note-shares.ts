// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";
import type { ShareLevel, SharedNotesGroupEntry } from "./types.js";

export const shareNoteAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  data: { sharedWithUserId: string; accessType: ShareLevel },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/notes/${noteId}/shares`, {
      headers: headersFor(session, familyId),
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
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/notes/${noteId}/shares/${sharedWithUserId}`, {
      headers: headersFor(session, familyId),
      data: { accessType },
      failOnStatusCode: false,
    }),
  );

export const removeNoteShareAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  sharedWithUserId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/notes/${noteId}/shares/${sharedWithUserId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const listNoteSharesAs = async (
  api: APIRequestContext,
  session: Session,
  noteId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get(`/api/notes/${noteId}/shares`, {
      headers: headersFor(session, familyId),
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

export const memberFamilyIdAs = async (
  api: APIRequestContext,
  session: Session,
  familyId: string | null | undefined,
): Promise<string | null> => {
  if (!familyId) {
    return null;
  }
  const response = await api.get("/api/families", {
    headers: headersFor(session),
    failOnStatusCode: false,
  });
  const body = (await response.json()) as { families?: { id: string }[] };
  return (body.families ?? []).some((family) => family.id === familyId) ? familyId : null;
};
