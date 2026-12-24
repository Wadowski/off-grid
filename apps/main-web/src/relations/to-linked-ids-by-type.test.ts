// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkedIdsByType } from "./to-linked-ids-by-type.js";
import type { EntityLinkRecord } from "./types.js";

const linkTo = (type: string, id: string) => ({ end: { type, id } }) as EntityLinkRecord;

describe("toLinkedIdsByType", () => {
  it("groups the linked ids by the type of the other end", () => {
    const links = [
      linkTo("calendar-event", "e1"),
      linkTo("note", "n1"),
      linkTo("file", "f1"),
      linkTo("note", "n2"),
      linkTo("list", "l1"),
    ];

    expect(toLinkedIdsByType(links)).toEqual({
      "calendar-event": new Set(["e1"]),
      file: new Set(["f1"]),
      note: new Set(["n1", "n2"]),
    });
  });
});
