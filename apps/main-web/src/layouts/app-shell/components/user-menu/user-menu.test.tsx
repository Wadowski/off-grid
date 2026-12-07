// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import type { CurrentUser } from "../../../../types.js";
import { UserMenu } from "./user-menu.js";

const member: CurrentUser = { name: "Anna Kowalska", email: "anna@example.com", role: "member" };
const admin: CurrentUser = { name: "Piotr Nowak", email: "piotr@example.com", role: "admin" };

const renderMenu = (user: CurrentUser) =>
  render(
    <MemoryRouter>
      <UserMenu user={user} />
    </MemoryRouter>,
  );

describe("UserMenu", () => {
  afterEach(() => {
    cleanup();
  });

  it("is a single link to the settings page", () => {
    renderMenu(member);

    const link = screen.getByRole("link", { name: /Account and security/ });
    expect(link).toHaveAttribute("href", "/settings");
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("shows the initials, name and role without a chevron", () => {
    renderMenu(member);

    const link = screen.getByRole("link", { name: /Account and security/ });
    expect(link.querySelector(".og-user-menu-avatar")).toHaveAttribute("data-initials", "AK");
    expect(link).toHaveTextContent("Anna Kowalska");
    expect(link).toHaveTextContent("Member");
    expect(link.querySelector(".og-user-menu-expand")).toBeNull();
    expect(link).not.toHaveTextContent("expand_more");
  });

  it("opens no menu and offers no sign out item", () => {
    renderMenu(member);

    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.queryByRole("menuitem")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText("Sign out")).not.toBeInTheDocument();
  });

  it("shows the admin role and links to settings without an admin settings entry", () => {
    renderMenu(admin);

    const link = screen.getByRole("link", { name: /Account and security/ });
    expect(link).toHaveAttribute("href", "/settings");
    expect(link).toHaveTextContent("Admin");
    expect(screen.queryByText("Admin settings")).not.toBeInTheDocument();
  });
});
