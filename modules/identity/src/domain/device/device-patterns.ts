// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const BROWSER_PATTERNS = [
  { name: "Edge", token: /\bEdg(?:e|A|iOS)?\// },
  { name: "Opera", token: /\b(?:OPR|Opera)\// },
  { name: "Samsung Internet", token: /\bSamsungBrowser\// },
  { name: "Firefox", token: /\b(?:Firefox|FxiOS)\// },
  { name: "Chrome", token: /\b(?:Chrome|CriOS|Chromium)\// },
  { name: "Safari", token: /\bSafari\// },
] as const;

export const SYSTEM_PATTERNS = [
  { name: "Android", token: /\bAndroid\b/ },
  { name: "iPhone", token: /\biPhone\b/ },
  { name: "iPad", token: /\biPad\b/ },
  { name: "Windows", token: /\bWindows\b/ },
  { name: "macOS", token: /\bMac OS X\b|\bMacintosh\b/ },
  { name: "ChromeOS", token: /\bCrOS\b/ },
  { name: "Linux", token: /\bLinux\b/ },
] as const;
