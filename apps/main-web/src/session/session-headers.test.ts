// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SessionState } from "./types.js";
import { sessionHeaders } from "./session-headers.js";
import { getSessionState } from "./get-session-state.js";

vi.mock("./get-session-state.js", () => ({ getSessionState: vi.fn() }));

const ACTIVE_FAMILY = "11111111-1111-4111-8111-111111111111";
const OTHER_FAMILY = "22222222-2222-4222-8222-222222222222";

const signedIn = (activeFamilyId: string | null): SessionState =>
  ({
    status: "signedIn",
    user: {},
    families: [],
    activeFamilyId,
  }) as unknown as SessionState;

describe("sessionHeaders", () => {
  beforeEach(() => {
    vi.mocked(getSessionState).mockReset();
  });

  it("sends the active family when the caller names none", () => {
    vi.mocked(getSessionState).mockReturnValue(signedIn(ACTIVE_FAMILY));

    expect(sessionHeaders(undefined, null).get("x-offgrid-family-id")).toBe(ACTIVE_FAMILY);
  });

  it("keeps a family id the caller set explicitly", () => {
    vi.mocked(getSessionState).mockReturnValue(signedIn(ACTIVE_FAMILY));

    const headers = sessionHeaders({ "x-offgrid-family-id": OTHER_FAMILY }, null);

    expect(headers.get("x-offgrid-family-id")).toBe(OTHER_FAMILY);
  });

  it("sends no family header when no family is active", () => {
    vi.mocked(getSessionState).mockReturnValue(signedIn(null));

    expect(sessionHeaders(undefined, null).has("x-offgrid-family-id")).toBe(false);
  });
});
