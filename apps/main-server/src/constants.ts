// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FILE_NAME_HEADER, PARENT_ID_HEADER } from "@offgrid/contracts";

export const BEARER_PATTERN = /^Bearer (.+)$/;
export const RATE_WINDOW_MS = 60_000;

export const CORS_ALLOWED_METHODS = ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"];

export const FAMILY_HEADER = "x-offgrid-family-id";

export const CORS_ALLOWED_HEADERS = [
  "accept",
  "authorization",
  "content-type",
  "last-event-id",
  "x-offgrid-dev-user-id",
  "x-offgrid-request",
  FAMILY_HEADER,
  "x-forwarded-for",
  "x-trace-id",
  FILE_NAME_HEADER,
  PARENT_ID_HEADER,
];

export const CORS_EXPOSED_HEADERS = ["x-trace-id"];

export const UNMATCHED_ROUTE = "unmatched";

export const MAX_MESSAGE_LENGTH = 500;

export const INTERNAL_MESSAGE = "Internal server error";

export const GENERIC_REJECTION_MESSAGE = "Request rejected";

export const MAIL_ENCRYPTION_KEY_BYTES = 32;

export const MODULE_NAME_PATTERN = /^[a-z][a-z0-9]*$/;

export const CONNECTION_TIMEOUT_MS = 5000;

export const ERROR_RECORD_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

export const ERROR_RECORD_PRUNE_INTERVAL_MS = 60 * 60 * 1000;

export const OUTBOX_PRUNE_INTERVAL_MS = 60 * 60 * 1000;

export const SECONDS_PER_DAY = 24 * 60 * 60;

export const DEFAULT_FILES_DIRECTORY = "/data/files";

export const DEFAULT_FILES_MAX_UPLOAD_BYTES = 50 * 1024 * 1024 * 1024;

export const DEFAULT_FILES_TRASH_RETENTION_DAYS = 30;

export const DEFAULT_NOTES_TRASH_RETENTION_DAYS = 30;

export const DEFAULT_LISTS_TRASH_RETENTION_DAYS = 30;

export const FORBIDDEN_FAMILY_MESSAGE = "You are not a member of this family";

export const INVALID_FAMILY_MESSAGE = "The family header must be a family id";

export const RECOVERY_USAGE = [
  "Usage:",
  "  recover-admin reset-password --email <email>",
  "  recover-admin create-admin --email <email> --name <display name>",
].join("\n");
