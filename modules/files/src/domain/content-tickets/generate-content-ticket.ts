// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { randomBytes } from "node:crypto";
import { CONTENT_TICKET_BYTE_LENGTH } from "../../constants.js";

export const generateContentTicket = (): string =>
  randomBytes(CONTENT_TICKET_BYTE_LENGTH).toString("base64url");
