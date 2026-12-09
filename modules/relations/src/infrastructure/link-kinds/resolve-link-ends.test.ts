// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEntityType } from "@offgrid/contracts";
import type { ModuleTransaction } from "@offgrid/db";
import { describe, expect, it } from "vitest";
import type { ActingContext, LinkKindAdapter, ResolvedLinkEnd } from "../../types.js";
import { resolveLinkEnds } from "./resolve-link-ends.js";

const acting: ActingContext = { userId: "u", familyId: null };
const tx = {} as ModuleTransaction;
const FAKE_KIND = "test-kind" as LinkableEntityType;
const OTHER_KIND = "other-kind" as LinkableEntityType;

const fakeAdapter = (type: LinkableEntityType, title: string): LinkKindAdapter => ({
  type,
  endGovernsLinks: false,
  resolveEnds: async (_tx, _acting, entityIds) =>
    entityIds.map((entityId): ResolvedLinkEnd => ({
      entityType: type,
      entityId,
      title: `${title} ${entityId}`,
      access: "write",
      details: {},
    })),
});

describe("resolveLinkEnds", () => {
  it("resolves an invented kind through its own adapter alone", async () => {
    const adapters = { [FAKE_KIND]: fakeAdapter(FAKE_KIND, "Fake") };

    const ends = await resolveLinkEnds(adapters, tx, acting, [
      { entityType: FAKE_KIND, entityId: "a" },
    ]);

    expect(ends).toEqual([
      { entityType: FAKE_KIND, entityId: "a", title: "Fake a", access: "write", details: {} },
    ]);
  });

  it("groups endpoints by kind and calls each adapter once with its own ids", async () => {
    const seen: Array<[string, string[]]> = [];
    const recording = (type: LinkableEntityType): LinkKindAdapter => ({
      type,
      endGovernsLinks: false,
      resolveEnds: async (_tx, _acting, entityIds) => {
        seen.push([type, [...entityIds]]);
        return [];
      },
    });

    await resolveLinkEnds(
      { [FAKE_KIND]: recording(FAKE_KIND), [OTHER_KIND]: recording(OTHER_KIND) },
      tx,
      acting,
      [
        { entityType: FAKE_KIND, entityId: "a" },
        { entityType: OTHER_KIND, entityId: "b" },
        { entityType: FAKE_KIND, entityId: "c" },
      ],
    );

    expect(seen).toEqual([
      [FAKE_KIND, ["a", "c"]],
      [OTHER_KIND, ["b"]],
    ]);
  });

  it("returns nothing for a kind with no adapter", async () => {
    const ends = await resolveLinkEnds({}, tx, acting, [{ entityType: FAKE_KIND, entityId: "a" }]);

    expect(ends).toEqual([]);
  });
});
