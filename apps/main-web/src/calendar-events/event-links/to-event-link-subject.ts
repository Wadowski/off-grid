// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkSubject } from "../../relations/types.js";

export const toEventLinkSubject = (eventId: string | null): LinkSubject | null =>
  eventId === null ? null : { type: "calendar-event", id: eventId };
