// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  createAdminClient,
  createApiClient,
  createAuthClient,
  createCalendarClient,
  createFamilyClient,
  createFilesClient,
  createFoodClient,
  createListsClient,
  createNotesClient,
  createNotificationsClient,
  createRelationsClient,
  createSystemClient,
} from "@offgrid/api-client";
import { API_PATH } from "../constants.js";
import { sendUploadWithSession } from "../session/send-upload-with-session.js";
import { sendWithSession } from "../session/send-with-session.js";
import { serverOrigin } from "./server-origin.js";

export const webApiClient = createApiClient({
  baseUrl: `${serverOrigin()}${API_PATH}`,
  fetch: sendWithSession,
  sendUpload: sendUploadWithSession,
});

export const webAuthClient = createAuthClient(webApiClient);
export const webAdminClient = createAdminClient(webApiClient);
export const webCalendarClient = createCalendarClient(webApiClient);
export const webFamilyClient = createFamilyClient(webApiClient);
export const webFilesClient = createFilesClient(webApiClient);
export const webFoodClient = createFoodClient(webApiClient);
export const webListsClient = createListsClient(webApiClient);
export const webNotesClient = createNotesClient(webApiClient);
export const webNotificationsClient = createNotificationsClient(webApiClient);
export const webRelationsClient = createRelationsClient(webApiClient);
export const webSystemClient = createSystemClient(webApiClient);
