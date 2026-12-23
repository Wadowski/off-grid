// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toEntityLinkTone } from "./to-entity-link-tone.js";

describe("toEntityLinkTone", () => {
  it("maps a calendar event to the event tone", () => {
    expect(toEntityLinkTone("calendar-event", undefined)).toBe("event");
  });

  it("maps a folder to the folder tone", () => {
    expect(toEntityLinkTone("file", true)).toBe("folder");
  });

  it("maps a note to the note tone", () => {
    expect(toEntityLinkTone("note", undefined)).toBe("note");
    expect(toEntityLinkTone("note", true)).toBe("note");
  });

  it("maps a list to the list tone", () => {
    expect(toEntityLinkTone("list", undefined)).toBe("list");
  });

  it("maps a file, or a file of unknown kind, to the file tone", () => {
    expect(toEntityLinkTone("file", false)).toBe("file");
    expect(toEntityLinkTone("file", undefined)).toBe("file");
  });
});
