// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncResource, AsyncStatus } from "./types.js";

export const toAsyncResource = <T>(status: AsyncStatus, data: T): AsyncResource<T> => {
  if (status === "ready") {
    return { status: "ready", data };
  }
  return { status };
};
