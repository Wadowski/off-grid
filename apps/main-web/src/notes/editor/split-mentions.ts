// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionSegment } from "../types.js";
import { isNameCharacter } from "./is-name-character.js";
import { unambiguousMentionNames } from "./unambiguous-mention-names.js";

const AT = "@";

const namesMatchAt = (text: string, start: number, name: string): boolean =>
  text.slice(start, start + name.length).toLowerCase() === name.toLowerCase();

const isNameEndAt = (text: string, index: number): boolean =>
  index >= text.length || !isNameCharacter(text.charAt(index));

const isMentionStartAt = (text: string, index: number): boolean =>
  text.charAt(index) === AT && (index === 0 || !isNameCharacter(text.charAt(index - 1)));

const matchedNameAt = (text: string, nameStart: number, names: readonly string[]): string | null =>
  names.find(
    (name) => namesMatchAt(text, nameStart, name) && isNameEndAt(text, nameStart + name.length),
  ) ?? null;

export const splitMentions = (text: string, names: readonly string[]): MentionSegment[] => {
  const usable = unambiguousMentionNames(names);
  const segments: MentionSegment[] = [];
  let plainStart = 0;
  let index = 0;
  while (index < text.length) {
    const matched = isMentionStartAt(text, index)
      ? matchedNameAt(text, index + AT.length, usable)
      : null;
    if (matched === null) {
      index++;
      continue;
    }
    if (plainStart < index) {
      segments.push({ kind: "text", value: text.slice(plainStart, index) });
    }
    segments.push({
      kind: "mention",
      name: text.slice(index + AT.length, index + AT.length + matched.length),
    });
    index += AT.length + matched.length;
    plainStart = index;
  }
  if (plainStart < text.length) {
    segments.push({ kind: "text", value: text.slice(plainStart) });
  }
  return segments;
};
