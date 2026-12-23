// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithI18n } from "../../test/render-with-i18n.js";
import { VersionHistory } from "./version-history.js";

const versions = [
  { id: "v2", number: 2, publishedAtLabel: "20 Dec 2026", isCurrent: true },
  { id: "v1", number: 1, publishedAtLabel: "18 Dec 2026", isCurrent: false },
];

describe("VersionHistory", () => {
  it("lists each version with its number and publish date", () => {
    renderWithI18n(<VersionHistory versions={versions} />);

    expect(screen.getByText("Version 2")).toBeInTheDocument();
    expect(screen.getByText("Version 1")).toBeInTheDocument();
    expect(screen.getByText("· 18 Dec 2026")).toBeInTheDocument();
  });

  it("marks only the current version", () => {
    renderWithI18n(<VersionHistory versions={versions} />);

    expect(screen.getAllByText("Current")).toHaveLength(1);
  });

  it("shows an empty message when there are no versions", () => {
    renderWithI18n(<VersionHistory versions={[]} />);

    expect(screen.getByText("No versions yet")).toBeInTheDocument();
  });
});
