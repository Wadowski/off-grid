// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { LinkKindAdapter } from "../../types.js";
import { calendarEventLinkKind } from "./calendar-event/calendar-event-link-kind.js";
import { fileLinkKind } from "./file/file-link-kind.js";
import { listLinkKind } from "./list/list-link-kind.js";
import { noteLinkKind } from "./note/note-link-kind.js";

export const linkKindAdapters: Record<LinkableEntityType, LinkKindAdapter> = {
  "calendar-event": calendarEventLinkKind,
  file: fileLinkKind,
  list: listLinkKind,
  note: noteLinkKind,
};
