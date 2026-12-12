// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { filterMentionPeople } from "./filter-mention-people.js";

const person = (displayName: string) => ({ userId: displayName, displayName });

const PEOPLE = [person("Ben Nowak"), person("Dora"), person("Cara"), person("Bo")];

describe("filterMentionPeople", () => {
  it("returns everyone for an empty query", () => {
    expect(filterMentionPeople(PEOPLE, "")).toEqual(PEOPLE);
  });

  it("matches a name by a case-insensitive part", () => {
    expect(filterMentionPeople(PEOPLE, "DO")).toEqual([person("Dora")]);
  });

  it("matches a part that is not at the start of the name", () => {
    expect(filterMentionPeople(PEOPLE, "nowak")).toEqual([person("Ben Nowak")]);
  });

  it("lists names that start with the query before names that only contain it", () => {
    expect(filterMentionPeople([person("Ben Nowak"), person("Nora")], "no")).toEqual([
      person("Nora"),
      person("Ben Nowak"),
    ]);
  });

  it("keeps the input order for names with the same match", () => {
    expect(filterMentionPeople([person("Cara"), person("Ca Ba")], "ca")).toEqual([
      person("Cara"),
      person("Ca Ba"),
    ]);
  });

  it("returns nothing when no name matches", () => {
    expect(filterMentionPeople(PEOPLE, "zzz")).toEqual([]);
  });

  it("keeps both people who share a name", () => {
    const twins = [person("Ben"), person("Ben")];
    expect(filterMentionPeople(twins, "be")).toHaveLength(2);
  });
});
