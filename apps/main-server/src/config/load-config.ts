// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReadSecretFile, ServerConfig } from "../types.js";
import { readSecretFileUtf8 } from "./read-secret-file-utf8.js";
import { environmentSchema } from "./environment-schema.js";
import { ConfigError } from "./config-error.js";
import { readMailEncryptionKey } from "./read-mail-encryption-key.js";
import { readRequiredSecret } from "./read-required-secret.js";
import { readUpdaterSettings } from "./read-updater-settings.js";

export const loadConfig = (
  env: NodeJS.ProcessEnv = process.env,
  readSecretFile: ReadSecretFile = readSecretFileUtf8,
): ServerConfig => {
  const parsed = environmentSchema.safeParse(env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new ConfigError(`invalid configuration: ${problems}`);
  }
  const values = parsed.data;

  return {
    http: { host: values.OFFGRID_HTTP_HOST, port: values.OFFGRID_HTTP_PORT },
    database: {
      host: values.OFFGRID_DATABASE_HOST,
      port: values.OFFGRID_DATABASE_PORT,
      name: values.OFFGRID_DATABASE_NAME,
      user: values.OFFGRID_DATABASE_USER,
      password: readRequiredSecret(
        "OFFGRID_DATABASE_PASSWORD_FILE",
        values.OFFGRID_DATABASE_PASSWORD_FILE,
        readSecretFile,
      ),
      poolMax: values.OFFGRID_DATABASE_POOL_MAX,
    },
    mail: {
      encryptionKey: readMailEncryptionKey(values.OFFGRID_MAIL_ENCRYPTION_KEY_FILE, readSecretFile),
    },
    trustedProxies: values.OFFGRID_TRUSTED_PROXIES,
    corsOrigins: values.OFFGRID_CORS_ORIGINS,
    rateLimitPerMinute: values.OFFGRID_RATE_LIMIT_PER_MINUTE,
    authRateLimits: {
      signInPerMinute: values.OFFGRID_SIGN_IN_RATE_LIMIT_PER_MINUTE,
      signUpPerMinute: values.OFFGRID_SIGN_UP_RATE_LIMIT_PER_MINUTE,
    },
    outbox: { retentionDays: values.OFFGRID_OUTBOX_RETENTION_DAYS },
    files: {
      directory: values.OFFGRID_FILES_DIRECTORY,
      maxUploadBytes: values.OFFGRID_FILES_MAX_UPLOAD_BYTES,
      trashRetentionDays: values.OFFGRID_FILES_TRASH_RETENTION_DAYS,
    },
    lists: { trashRetentionDays: values.OFFGRID_LISTS_TRASH_RETENTION_DAYS },
    notes: { trashRetentionDays: values.OFFGRID_NOTES_TRASH_RETENTION_DAYS },
    version: {
      version: values.OFFGRID_VERSION,
      ...(values.OFFGRID_COMMIT === undefined ? {} : { commit: values.OFFGRID_COMMIT }),
    },
    updater: readUpdaterSettings(
      values.OFFGRID_UPDATER_URL,
      values.OFFGRID_UPDATER_TOKEN_FILE,
      readSecretFile,
    ),
    logLevel: values.OFFGRID_LOG_LEVEL,
  };
};
