// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { linkableKinds } from "./linkable-kinds.js";

export const crossEntityLinkEndSchema = z.discriminatedUnion(
  "type",
  linkableKinds.map((kind) => kind.endSchema) as unknown as [
    (typeof linkableKinds)[number]["endSchema"],
    ...(typeof linkableKinds)[number]["endSchema"][],
  ],
);
