// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventLinkableKind } from "./linkable-kind-calendar-event.js";
import { fileLinkableKind } from "./linkable-kind-file.js";
import { listLinkableKind } from "./linkable-kind-list.js";
import { noteLinkableKind } from "./linkable-kind-note.js";

export const linkableKinds = [
  calendarEventLinkableKind,
  fileLinkableKind,
  listLinkableKind,
  noteLinkableKind,
] as const;
