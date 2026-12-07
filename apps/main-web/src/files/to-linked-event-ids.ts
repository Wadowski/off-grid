// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileLink } from "./types.js";

export const toLinkedEventIds = (links: readonly FileLink[]): ReadonlySet<string> =>
  new Set(links.flatMap((link) => (link.end?.type === "calendar-event" ? [link.end.id] : [])));
