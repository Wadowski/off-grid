// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Menu } from "../../../menu/menu.js";
import type { EntityLinkRowMenuProps } from "./types.js";

export const EntityLinkRowMenu = ({ title, onRemove }: EntityLinkRowMenuProps) => {
  const { t } = useTranslation();
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <Menu
      label={t("entityLinks.remove.menuLabel", { title })}
      items={[
        {
          id: "remove",
          textId: "entityLinks.remove.action",
          icon: "link_off",
          tone: "danger",
          testId: "entity-link-remove-action",
          onSelect: onRemove,
        },
      ]}
      triggerTestId="entity-link-menu-trigger"
      menuTestId="entity-link-menu"
      triggerRef={triggerRef}
    />
  );
};
