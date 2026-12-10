// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import type { NoteDueListCursor } from "../../types.js";
import { afterDueNoteCursorCondition } from "./after-due-note-cursor-condition.js";

const NOTE_ID = "018f3c2e-7b1a-7c3d-9e4f-0a1b2c3d4e5f";
const UPDATED_AT = "2026-01-02T03:04:05.000Z";

const cursor = (overrides: Partial<NoteDueListCursor>): NoteDueListCursor => ({
  sort: "due",
  direction: "asc",
  dueOn: "2026-12-20",
  updatedAt: UPDATED_AT,
  noteId: NOTE_ID,
  ...overrides,
});

describe("afterDueNoteCursorCondition", () => {
  it("continues after a dated cursor with later dates, undated notes and the same day's tail", () => {
    const where = afterDueNoteCursorCondition(cursor({}));

    expect(where.OR).toHaveLength(3);
    expect(where.OR[0]).toEqual({ todoDueOn: { gt: new Date("2026-12-20T00:00:00.000Z") } });
    expect(where.OR[1]).toEqual({ todoDueOn: null });
    expect(where.OR[2]).toMatchObject({ todoDueOn: new Date("2026-12-20T00:00:00.000Z") });
  });

  it("walks earlier dates first when the direction is desc", () => {
    const where = afterDueNoteCursorCondition(cursor({ direction: "desc" }));

    expect(where.OR[0]).toEqual({ todoDueOn: { lt: new Date("2026-12-20T00:00:00.000Z") } });
  });

  it("continues an undated cursor with the undated notes that follow it", () => {
    const where = afterDueNoteCursorCondition(cursor({ dueOn: null }));

    expect(where).toMatchObject({ todoDueOn: null });
  });
});
