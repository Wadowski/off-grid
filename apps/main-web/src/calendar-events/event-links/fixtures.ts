// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventLinkRecord } from "./types.js";

export const FILE_ID = "3d6f1a2b-5c4e-4f7a-8b9c-0d1e2f3a4b5c";
export const DRIVE_ID = "8a9b0c1d-2e3f-4a5b-9c6d-7e8f9a0b1c2d";
export const EVENT_ID = "b1c2d3e4-f5a6-4b7c-8d9e-0f1a2b3c4d5e";
export const LINKED_EVENT_ID = "c2d3e4f5-a6b7-4c8d-9e0f-1a2b3c4d5e6f";
export const FOLDER_ID = "d3e4f5a6-b7c8-4d9e-8f0a-2b3c4d5e6f70";
export const LINK_ID = "e4f5a6b7-c8d9-4e0f-9a1b-3c4d5e6f7081";
export const EVENT_LINK_ID = "f5a6b7c8-d9e0-4f1a-8b2c-4d5e6f708192";
export const FOLDER_LINK_ID = "a6b7c8d9-e0f1-4a2b-9c3d-5e6f708192a3";

export const FILE_LINK = {
  id: LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FILE_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Plan.pdf",
  end: { type: "file", id: FILE_ID, title: "Plan.pdf", isFolder: false, driveId: DRIVE_ID },
} as EventLinkRecord;

export const FOLDER_LINK = {
  id: FOLDER_LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "file",
  targetId: FOLDER_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Taxes",
  end: { type: "file", id: FOLDER_ID, title: "Taxes", isFolder: true, driveId: DRIVE_ID },
} as EventLinkRecord;

export const EVENT_LINK = {
  id: EVENT_LINK_ID,
  sourceType: "calendar-event",
  sourceId: EVENT_ID,
  targetType: "calendar-event",
  targetId: LINKED_EVENT_ID,
  createdAt: "2026-11-20T10:00:00.000Z",
  title: "Checkup",
  end: { type: "calendar-event", id: LINKED_EVENT_ID, title: "Checkup" },
} as EventLinkRecord;
