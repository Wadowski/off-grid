// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListShareAccess } from "./types.js";

export const canShareList = (access: ListShareAccess): boolean => access === "manage";
