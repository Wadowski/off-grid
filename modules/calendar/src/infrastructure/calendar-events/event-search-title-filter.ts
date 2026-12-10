// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { escapeLikePattern } from "@offgrid/db";

export const eventSearchTitleFilter = (title: string | undefined) =>
  title === undefined
    ? {}
    : { title: { contains: escapeLikePattern(title), mode: "insensitive" as const } };
