// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SessionState } from "../../session/types.js";

export const viewerUserIdOf = (state: SessionState): string | null =>
  state.status === "signedIn" ? state.user.id : null;
