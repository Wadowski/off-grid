// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { toRemoveHandler } from "./to-remove-handler.js";
import type { EntityLinkRecord } from "./types.js";

const LINK = { id: "link-1", canRemove: true } as EntityLinkRecord;

describe("toRemoveHandler", () => {
  it("requests the removal with the link id and the title when the link can be removed", () => {
    const requestRemove = vi.fn();

    toRemoveHandler(LINK, "Plan.pdf", requestRemove)?.();

    expect(requestRemove).toHaveBeenCalledWith({ id: "link-1", title: "Plan.pdf" });
  });

  it("returns no handler when the caller cannot remove the link", () => {
    expect(
      toRemoveHandler({ ...LINK, canRemove: false } as EntityLinkRecord, "Plan.pdf", vi.fn()),
    ).toBeUndefined();
  });

  it("returns no handler without a request handler", () => {
    expect(toRemoveHandler(LINK, "Plan.pdf", undefined)).toBeUndefined();
  });
});
