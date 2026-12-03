// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { createRelationsClient } from "@offgrid/api-client";

export type CrossEntityLink = Awaited<
  ReturnType<ReturnType<typeof createRelationsClient>["listCrossEntityLinks"]>
>[number];
