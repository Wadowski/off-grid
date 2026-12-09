// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { linkableKinds } from "./linkable-kinds.js";

export const isLinkablePair = (sourceType: string, targetType: string): boolean =>
  linkableKinds.some(
    (kind) =>
      kind.type === sourceType && (kind.linksWith as readonly string[]).includes(targetType),
  );
