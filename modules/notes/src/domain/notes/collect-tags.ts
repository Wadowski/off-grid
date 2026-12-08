// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TAG_MAX_LENGTH } from "@offgrid/contracts";
import { continuesIntoLetter } from "./continues-into-letter.js";
import { isTagCharacter } from "./is-tag-character.js";
import { isTagStart } from "./is-tag-start.js";

export const collectTags = (text: string): string[] => {
  const tags: string[] = [];
  let index = 0;
  while (index < text.length) {
    if (text[index] !== "#" || !isTagStart(text, index)) {
      index++;
      continue;
    }
    const nameStart = index + 1;
    let nameEnd = nameStart;
    while (nameEnd < text.length && isTagCharacter(text[nameEnd] ?? "")) {
      nameEnd++;
    }
    const nameLength = nameEnd - nameStart;
    if (
      nameLength >= 1 &&
      nameLength <= NOTE_TAG_MAX_LENGTH &&
      !continuesIntoLetter(text, nameEnd)
    ) {
      tags.push(text.slice(nameStart, nameEnd).toLowerCase());
    }
    index = nameEnd;
  }
  return tags;
};
