// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const CORE_DIRECTORIES = [
  "application/cross-entity-links",
  "http/cross-entity-links",
  "infrastructure/cross-entity-links",
  "domain",
] as const;

const KIND_LITERAL = /"(note|file|calendar-event)"/;

const sourcesOf = (directory: string): string[] =>
  readdirSync(new URL(`../../${directory}`, import.meta.url))
    .filter((name) => name.endsWith(".ts") && !name.endsWith(".test.ts"))
    .map((name) => `${directory}/${name}`);

describe("the link core", () => {
  it("names no kind in its files", () => {
    const offenders = CORE_DIRECTORIES.flatMap(sourcesOf).filter((path) =>
      KIND_LITERAL.test(readFileSync(new URL(`../../${path}`, import.meta.url), "utf8")),
    );

    expect(offenders).toEqual([]);
  });
});
