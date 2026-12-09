// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_ALLOWED_LINK_PROTOCOLS } from "../constants.js";

export const isAllowedLinkHref = (href: string | undefined): boolean => {
  if (href === undefined) {
    return false;
  }
  try {
    return NOTE_ALLOWED_LINK_PROTOCOLS.includes(new URL(href).protocol);
  } catch {
    return false;
  }
};
