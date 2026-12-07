// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileLinksState } from "./types.js";

export const toFileLinksCount = (links: FileLinksState): number | null =>
  links.status === "ready" && links.links.length > 0 ? links.links.length : null;
