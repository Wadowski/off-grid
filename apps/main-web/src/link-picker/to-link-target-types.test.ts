// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { toLinkTargetTypes } from "./to-link-target-types.js";

describe("toLinkTargetTypes", () => {
  it("offers event, note and file to an event", () => {
    expect(toLinkTargetTypes("calendar-event")).toEqual(["calendar-event", "note", "file"]);
  });

  it("offers event, note and file to a file", () => {
    expect(toLinkTargetTypes("file")).toEqual(["calendar-event", "note", "file"]);
  });

  it("offers only event and file to a note, because a note cannot link to a note", () => {
    expect(toLinkTargetTypes("note")).toEqual(["calendar-event", "file"]);
  });
});
