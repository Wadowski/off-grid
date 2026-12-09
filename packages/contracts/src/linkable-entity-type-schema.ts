// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { linkableKinds } from "./linkable-kinds.js";

export const linkableEntityTypeSchema = z.enum(
  linkableKinds.map((kind) => kind.type) as [
    (typeof linkableKinds)[number]["type"],
    ...(typeof linkableKinds)[number]["type"][],
  ],
);
