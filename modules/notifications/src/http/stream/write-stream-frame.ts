// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ServerResponse } from "node:http";
import { waitForDrain } from "./wait-for-drain.js";

export const writeStreamFrame = async (response: ServerResponse, frame: string): Promise<void> => {
  if (response.destroyed || response.writableEnded) {
    throw new Error("notification stream closed");
  }
  if (!response.write(frame)) {
    await waitForDrain(response);
  }
};
