// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { initialsOf } from "../../../../session/initials-of.js";
import type { CurrentUser } from "../../../../types.js";
import { userMenuLinkStyle } from "./styles.js";
import type { UserMenuProps } from "./types.js";

const roleTextIdOf = (user: CurrentUser): "userMenu.roleAdmin" | "userMenu.roleMember" =>
  user.role === "admin" ? "userMenu.roleAdmin" : "userMenu.roleMember";

export const UserMenu = ({ user }: UserMenuProps) => {
  const { t } = useTranslation();

  return (
    <Link
      to="/settings"
      className="og-user-menu"
      style={userMenuLinkStyle}
      aria-label={`${t("userMenu.accountAndSecurity")}, ${user.name}, ${t(roleTextIdOf(user))}`}
    >
      <span
        className="og-user-menu-avatar"
        data-initials={initialsOf(user.name)}
        aria-hidden="true"
      />
      <span className="og-user-menu-meta" aria-hidden="true">
        <Text variant="label" value={user.name} />{" "}
        <Text variant="caption" textId={roleTextIdOf(user)} />
      </span>
    </Link>
  );
};
