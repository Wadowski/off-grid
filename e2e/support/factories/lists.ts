// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { APIRequestContext } from "@playwright/test";
import type { JsonResponse, Session } from "./instance-admin.js";
import { headersFor, toJsonResponse } from "./notes.js";
import type { ShareLevel } from "./types.js";

export const createListAs = async (
  api: APIRequestContext,
  session: Session,
  data: { scope: "personal" | "family"; title: string; listType: "general" | "shopping" },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post("/api/lists", {
      headers: headersFor(session, familyId),
      data,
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

export const shareListAs = async (
  api: APIRequestContext,
  session: Session,
  listId: string,
  data: { sharedWithUserId: string; accessType: ShareLevel },
  familyId?: string | null,
): Promise<JsonResponse> =>
  toJsonResponse(
    await api.post(`/api/lists/${listId}/shares`, {
      headers: headersFor(session, familyId),
      data,
      failOnStatusCode: false,
    }),
  );
