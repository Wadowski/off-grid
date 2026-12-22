// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { collectTags } from "./collect-tags.js";
import { removeCode } from "@offgrid/mentions";

export const deriveTags = (content: string): string[] => [
  ...new Set(collectTags(removeCode(content))),
];
