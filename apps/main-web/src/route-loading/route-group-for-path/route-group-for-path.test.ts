// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { ROUTE_GROUP_LOADERS } from "../route-groups/route-group-loaders.js";
import { routeGroupForPath } from "./route-group-for-path.js";

describe("routeGroupForPath", () => {
  it("maps the home page to the families group", () => {
    expect(routeGroupForPath("/")).toBe(ROUTE_GROUP_LOADERS.families);
  });

  it("maps paths inside an area to that area's group", () => {
    expect(routeGroupForPath("/calendar/month")).toBe(ROUTE_GROUP_LOADERS.calendar);
    expect(routeGroupForPath("/files/drive-1/folder/folder-2")).toBe(ROUTE_GROUP_LOADERS.files);
    expect(routeGroupForPath("/notes")).toBe(ROUTE_GROUP_LOADERS.notes);
    expect(routeGroupForPath("/notes/personal/all")).toBe(ROUTE_GROUP_LOADERS.notes);
    expect(routeGroupForPath("/lists")).toBe(ROUTE_GROUP_LOADERS.lists);
    expect(routeGroupForPath("/lists/groceries")).toBe(ROUTE_GROUP_LOADERS.lists);
    expect(routeGroupForPath("/settings/families/family-1")).toBe(ROUTE_GROUP_LOADERS.settings);
    expect(routeGroupForPath("/admin/email")).toBe(ROUTE_GROUP_LOADERS.admin);
  });

  it("maps the sign-in pages to the auth group", () => {
    expect(routeGroupForPath("/sign-in")).toBe(ROUTE_GROUP_LOADERS.auth);
    expect(routeGroupForPath("/create-account")).toBe(ROUTE_GROUP_LOADERS.auth);
  });

  it("maps the family onboarding paths to the families group", () => {
    expect(routeGroupForPath("/families/new")).toBe(ROUTE_GROUP_LOADERS.families);
    expect(routeGroupForPath("/families/join")).toBe(ROUTE_GROUP_LOADERS.families);
    expect(routeGroupForPath("/welcome")).toBe(ROUTE_GROUP_LOADERS.families);
  });

  it("ignores a trailing slash", () => {
    expect(routeGroupForPath("/calendar/")).toBe(ROUTE_GROUP_LOADERS.calendar);
    expect(routeGroupForPath("/sign-in/")).toBe(ROUTE_GROUP_LOADERS.auth);
  });

  it("returns no group for a path that only shares a prefix with an area", () => {
    expect(routeGroupForPath("/calendarx")).toBeUndefined();
    expect(routeGroupForPath("/unknown")).toBeUndefined();
  });
});
