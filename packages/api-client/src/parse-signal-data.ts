// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { streamSignalSchema, type StreamSignal } from "@offgrid/contracts";
import { parseJsonOrUndefined } from "./parse-json-or-undefined.js";

export const parseSignalData = (data: string): StreamSignal | undefined => {
  const result = streamSignalSchema.safeParse(parseJsonOrUndefined(data));
  return result.success ? result.data : undefined;
};
