// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { jsonContent } from "./json-content.js";

export const noteRequestBody = (schemaName: string) => ({
  required: true,
  content: jsonContent(schemaName),
});
