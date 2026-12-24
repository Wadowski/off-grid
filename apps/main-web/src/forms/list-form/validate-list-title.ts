// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listTitleSchema } from "@offgrid/contracts";
import type { ListTitleError } from "./types.js";

export const validateListTitle = (title: string): ListTitleError | undefined => {
  if (title.trim().length === 0) {
    return "required";
  }
  return listTitleSchema.safeParse(title).success ? undefined : "tooLong";
};
