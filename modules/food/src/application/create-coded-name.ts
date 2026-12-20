// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { isUniqueViolation } from "../domain/is-unique-violation.js";
import { pickTranslatedName } from "../domain/pick-translated-name.js";
import { toReferenceCode } from "../domain/to-reference-code.js";
import type { CodedNameInsert, CodedNameRow, CreateCodedNameOutcome } from "../types.js";

export const createCodedName = async (
  insertRow: (row: CodedNameInsert) => Promise<CodedNameRow>,
  actorUserId: string,
  name: string,
): Promise<CreateCodedNameOutcome> => {
  const code = toReferenceCode(name);
  if (code === null) {
    return { outcome: "invalid" };
  }
  try {
    const row = await insertRow({ code, name, createdBy: actorUserId });
    return {
      outcome: "created",
      value: { code: row.code, name: pickTranslatedName(row.translations, "en") },
    };
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { outcome: "conflict" };
    }
    throw error;
  }
};
