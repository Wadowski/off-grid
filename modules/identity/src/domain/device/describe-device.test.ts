// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { describeDevice } from "./describe-device.js";

const FIREFOX_LINUX = "Mozilla/5.0 (X11; Linux x86_64; rv:130.0) Gecko/20100101 Firefox/130.0";
const CHROME_WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const EDGE_WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0";
const CHROME_ANDROID =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const SAMSUNG_ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/130.0.0.0 Mobile Safari/537.36";
const SAFARI_MACOS =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1";
const CHROME_IOS =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.6723.90 Mobile/15E148 Safari/604.1";
const CHROME_CHROMEOS =
  "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";
const OPERA_WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0";

describe("describeDevice", () => {
  it.each([
    ["Firefox on Linux", FIREFOX_LINUX],
    ["Firefox on Linux", `${FIREFOX_LINUX} Fedora`],
    ["Chrome on Windows", CHROME_WINDOWS],
    ["Edge on Windows", EDGE_WINDOWS],
    ["Chrome on Android", CHROME_ANDROID],
    ["Samsung Internet on Android", SAMSUNG_ANDROID],
    ["Safari on macOS", SAFARI_MACOS],
    ["Safari on iPhone", SAFARI_IPHONE],
    ["Chrome on iPhone", CHROME_IOS],
    ["Chrome on ChromeOS", CHROME_CHROMEOS],
    ["Opera on Windows", OPERA_WINDOWS],
  ])("names %s from the User-Agent", (expected, userAgent) => {
    expect(describeDevice(userAgent)).toBe(expected);
  });

  it.each([["curl/8.7.1"], [""], ["   "]])(
    "returns null for an unrecognised User-Agent %j",
    (userAgent) => {
      expect(describeDevice(userAgent)).toBeNull();
    },
  );

  it("returns null when the User-Agent is missing", () => {
    expect(describeDevice(undefined)).toBeNull();
  });

  it("keeps the label within 100 characters for an oversized User-Agent", () => {
    const label = describeDevice(`${FIREFOX_LINUX} ${"x".repeat(10_000)}`);
    expect(label).not.toBeNull();
    expect(label?.length ?? 0).toBeLessThanOrEqual(100);
  });
});
