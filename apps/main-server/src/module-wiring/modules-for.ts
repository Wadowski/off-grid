// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarModule } from "@offgrid/calendar";
import { createNotificationsModule } from "@offgrid/notifications";
import { relationsModule } from "@offgrid/relations";
import { createSystemModule } from "@offgrid/system";
import { familyModule } from "@offgrid/family";
import { foodModule } from "@offgrid/food";
import { createFilesModule } from "@offgrid/files";
import { createIdentityModule } from "@offgrid/identity";
import { createListsModule } from "@offgrid/lists";
import { createNotesModule } from "@offgrid/notes";
import type { ModuleDescriptor, ServerConfig } from "../types.js";
import { createListCalendarPorts } from "./cross-module-api/create-list-calendar-ports.js";

export const modulesFor = (config: ServerConfig): readonly ModuleDescriptor[] => [
  familyModule,
  foodModule,
  calendarModule,
  createIdentityModule({
    mailEncryptionKey: config.mail.encryptionKey,
    authRateLimits: config.authRateLimits,
  }),
  createListsModule({
    trashRetentionDays: config.lists.trashRetentionDays,
    calendarPorts: createListCalendarPorts,
  }),
  createNotesModule({ trashRetentionDays: config.notes.trashRetentionDays }),
  createNotificationsModule(),
  relationsModule,
  createFilesModule({
    directory: config.files.directory,
    maxUploadBytes: config.files.maxUploadBytes,
    trashRetentionDays: config.files.trashRetentionDays,
  }),
  createSystemModule({ ...config.version, updater: config.updater }),
];
