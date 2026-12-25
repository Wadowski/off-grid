// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";
import type { ListScopeName, ListShareAccess, ListTypeName } from "./types.js";

export const createListAs = async (
  api: APIRequestContext,
  session: Session,
  data: { scope: ListScopeName; title: string; listType: ListTypeName },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post("/api/lists", {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const addListItemAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  text: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/lists/${listId}/items`, {
      headers: headersFor(session, familyId),
      data: { text },
      failOnStatusCode: false,
    }),
  );

export const listListItemsAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get(`/api/lists/${listId}/items`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const updateListItemAs = async (
  api: APIRequestContext,
  session: Session,
  itemId: string,
  data: { expectedVersion: number; text?: string },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/lists/items/${itemId}`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const getListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get(`/api/lists/${listId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const archiveListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  expectedVersion: number,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/lists/${listId}`, {
      headers: headersFor(session, familyId),
      data: { archived: true, expectedVersion },
      failOnStatusCode: false,
    }),
  );

export const trashListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/lists/${listId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const trashListItemAs = async (
  api: APIRequestContext,
  session: Session,
  itemId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/lists/items/${itemId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const shareListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  data: { sharedWithUserId: string; accessType: ListShareAccess },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/lists/${listId}/shares`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );

export const removeListShareAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  sharedWithUserId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.delete(`/api/lists/${listId}/shares/${sharedWithUserId}`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const restoreListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/lists/${listId}/restore`, {
      headers: headersFor(session, familyId),
      failOnStatusCode: false,
    }),
  );

export const checkListItemAs = async (
  api: APIRequestContext,
  session: Session,
  itemId: string,
  expectedVersion: number,
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/lists/items/${itemId}/check`, {
      headers: headersFor(session, familyId),
      data: { expectedVersion },
      failOnStatusCode: false,
    }),
  );

export const countListsAs = async (
  api: APIRequestContext,
  session: Session,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.get("/api/lists/counts", { headers: headersFor(session), failOnStatusCode: false }),
  );

export const renameListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  data: { title: string; expectedVersion: number },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.patch(`/api/lists/${listId}`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );
