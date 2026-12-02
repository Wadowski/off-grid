// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ContentDisposition, ContentTicketPolicy } from "../../types.js";
import {
  CONTENT_TICKET_ATTACHMENT_LIFETIME_MS,
  CONTENT_TICKET_INLINE_LIFETIME_MS,
} from "../../constants.js";

export const toContentTicketPolicy = (disposition: ContentDisposition): ContentTicketPolicy =>
  disposition === "attachment"
    ? { lifetimeMs: CONTENT_TICKET_ATTACHMENT_LIFETIME_MS, singleUse: true }
    : { lifetimeMs: CONTENT_TICKET_INLINE_LIFETIME_MS, singleUse: false };
