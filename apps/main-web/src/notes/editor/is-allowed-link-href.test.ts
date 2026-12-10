// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isAllowedLinkHref } from "./is-allowed-link-href.js";

describe("isAllowedLinkHref", () => {
  it("keeps http, https and mailto links", () => {
    expect(isAllowedLinkHref("https://example.test/guide")).toBe(true);
    expect(isAllowedLinkHref("http://example.test")).toBe(true);
    expect(isAllowedLinkHref("mailto:anna@example.test")).toBe(true);
  });

  it("drops javascript and data links", () => {
    expect(isAllowedLinkHref("javascript:window.alert(1)")).toBe(false);
    expect(isAllowedLinkHref("data:text/html,<script>alert(1)</script>")).toBe(false);
  });

  it("drops relative links and a missing target", () => {
    expect(isAllowedLinkHref("/notes/other")).toBe(false);
    expect(isAllowedLinkHref("notes/other")).toBe(false);
    expect(isAllowedLinkHref(undefined)).toBe(false);
  });
});
