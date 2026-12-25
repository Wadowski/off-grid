// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const EVENT_NAME_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*-v([1-9][0-9]*)$/;

export const SECOND_MS = 1000;

export const COVER_MEDIA_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp"] as const;

export const MAX_STEPS_PER_VERSION = 100;

export const MAX_MEAL_PLAN_ASSIGNEES = 50;

export const EVENT_TITLE_MAX_LENGTH = 200;

export const LIST_TITLE_MAX_LENGTH = 200;

export const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

export const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export const END_BEFORE_START_REASON = "endsBeforeStart";

export const MAIL_PROVIDERS = ["gmail", "icloud", "fastmail", "other"] as const;

export const MAIL_SECURITY = ["tls", "starttls", "none"] as const;

export const MAIL_PRESETS = {
  gmail: { host: "smtp.gmail.com", port: 587, security: "starttls" },
  icloud: { host: "smtp.mail.me.com", port: 587, security: "starttls" },
  fastmail: { host: "smtp.fastmail.com", port: 465, security: "tls" },
} as const;

export const MAIL_PROVIDER_BY_DOMAIN: ReadonlyMap<string, (typeof MAIL_PROVIDERS)[number]> =
  new Map([
    ["gmail.com", "gmail"],
    ["googlemail.com", "gmail"],
    ["icloud.com", "icloud"],
    ["me.com", "icloud"],
    ["mac.com", "icloud"],
    ["fastmail.com", "fastmail"],
    ["fastmail.fm", "fastmail"],
  ]);

export const RELEASE_VERSION_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

export const GIT_COMMIT_PATTERN = /^[0-9a-f]{40}$/;

export const SERVER_IMAGE_REFERENCE_PATTERN =
  /^ghcr\.io\/[a-z0-9][a-z0-9-]*\/offgrid-main-server@sha256:[0-9a-f]{64}$/;

export const WEB_IMAGE_REFERENCE_PATTERN =
  /^ghcr\.io\/[a-z0-9][a-z0-9-]*\/offgrid-main-web@sha256:[0-9a-f]{64}$/;

export const RELEASE_PLATFORMS = ["linux/amd64", "linux/arm64"] as const;

export const FORWARD_STEP_NAMES = [
  "verify_version",
  "backup",
  "pull",
  "migrate",
  "replace",
  "health",
] as const;

export const ROLLBACK_STEP_NAMES = [
  "rollback_stop",
  "rollback_restore",
  "rollback_start",
  "rollback_health",
] as const;

export const UPDATE_STEP_NAMES = [...FORWARD_STEP_NAMES, ...ROLLBACK_STEP_NAMES] as const;

export const UPDATE_STEP_STATES = ["pending", "running", "succeeded", "failed", "skipped"] as const;

export const UPDATE_OUTCOMES = [
  "in_progress",
  "succeeded",
  "refused",
  "failed_before_change",
  "rolled_back",
  "failed_needs_admin",
] as const;

export const UPDATE_RUN_STATES = [
  "idle",
  "running",
  "succeeded",
  "failed",
  "rolled_back",
  "needs_admin",
  "interrupted",
] as const;

export const UPDATE_ERROR_CODES = [
  "ACCESS_DENIED",
  "UPDATER_UNAVAILABLE",
  "UPDATER_ERROR",
  "RELEASE_SOURCE_UNREACHABLE",
  "CURRENT_VERSION_UNKNOWN",
  "UPDATE_ALREADY_RUNNING",
  "NO_UPDATE_AVAILABLE",
  "UPDATE_NOT_ALLOWED",
] as const;

export const NOTE_TITLE_MAX_LENGTH = 200;

export const NOTE_CONTENT_MAX_LENGTH = 200000;

export const NOTE_TAG_MAX_LENGTH = 50;

export const NOTE_EXCERPT_MAX_LENGTH = 200;

export const NOTE_COLORS = ["blue", "teal", "green", "amber", "rose", "violet"] as const;

export const FOLDER_MAX_DEPTH = 5;

export const CROSS_OWNER_MOVE_MAX_ENTRIES = 500;

export const FILE_SEARCH_DEFAULT_LIMIT = 25;

export const FILE_SEARCH_MAX_LIMIT = 50;

export const FILE_SEARCH_MAX_QUERY_LENGTH = 100;

export const FILE_SEARCH_MAX_DRIVE_IDS = 10;

export const FOOD_PLAN_DEFAULT_START_TIMES = {
  breakfast: "08:00",
  lunch: "13:00",
  dinner: "18:00",
  snack: "16:00",
} as const;

export const MAX_PLAN_RANGE_DAYS = 62;
