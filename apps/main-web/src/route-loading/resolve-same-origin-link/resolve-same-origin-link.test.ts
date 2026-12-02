// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it } from "vitest";
import { resolveSameOriginLink } from "./resolve-same-origin-link.js";

const elementInside = (html: string, selector: string): Element => {
  document.body.innerHTML = html;
  const element = document.querySelector(selector);
  if (element === null) {
    throw new Error(`No element matches ${selector}`);
  }
  return element;
};

describe("resolveSameOriginLink", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("resolves a link to a path on the same origin", () => {
    const element = elementInside('<a href="/calendar/month"><span>Month</span></a>', "span");
    expect(resolveSameOriginLink(element)?.pathname).toBe("/calendar/month");
  });

  it("ignores a link to another origin", () => {
    const element = elementInside('<a href="https://example.org/calendar">Other</a>', "a");
    expect(resolveSameOriginLink(element)).toBeUndefined();
  });

  it("ignores an element that is not inside a link with an href", () => {
    expect(resolveSameOriginLink(elementInside("<button>Save</button>", "button"))).toBeUndefined();
    expect(resolveSameOriginLink(elementInside("<a>No href</a>", "a"))).toBeUndefined();
  });

  it("ignores an event target that is not an element", () => {
    expect(resolveSameOriginLink(window)).toBeUndefined();
    expect(resolveSameOriginLink(null)).toBeUndefined();
  });
});
