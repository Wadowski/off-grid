// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { noteTagSchema } from "@offgrid/contracts";

export const toValidTags = (tags: readonly string[]): readonly string[] =>
  tags.filter((tag) => noteTagSchema.safeParse(tag).success);
