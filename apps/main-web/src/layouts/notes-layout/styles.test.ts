// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { notesLayoutStyle } from "./styles.js";

describe("notesLayoutStyle", () => {
  it("keeps the notes page in one column on a phone", () => {
    expect(notesLayoutStyle(true).gridTemplateColumns).toBe("minmax(0, 1fr)");
  });

  it("caps the rail and the list by a share of the width so the editor keeps the rest", () => {
    expect(notesLayoutStyle(false).gridTemplateColumns).toBe(
      "minmax(11rem, min(15rem, 22%)) minmax(14rem, min(20rem, 30%)) minmax(0, 1fr)",
    );
  });

  it("lets the editor column shrink below its content width", () => {
    const columns = notesLayoutStyle(false).gridTemplateColumns;
    expect(columns?.endsWith("minmax(0, 1fr)")).toBe(true);
  });
});
