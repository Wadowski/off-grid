// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import { NavIndicator } from "../nav-indicator/nav-indicator.js";
import { appNavItems } from "../../navigation.js";
import { AppNavLabel } from "./components/app-nav-label/app-nav-label.js";
import { useActiveNavIndex } from "./use-active-nav-index.js";

export const AppNav = () => {
  const { t } = useTranslation();
  const activeIndex = useActiveNavIndex(appNavItems);

  return (
    <nav aria-label={t("navLabel")} className="og-app-nav" data-testid="app-nav">
      <NavIndicator
        orientation="vertical"
        index={activeIndex}
        count={appNavItems.length}
        testId="app-nav-indicator"
      />
      {appNavItems.map((item) =>
        item.path === undefined ? (
          <span
            key={item.id}
            className="og-app-nav-item og-app-nav-item-disabled"
            aria-disabled="true"
          >
            <AppNavLabel item={item} />
          </span>
        ) : (
          <NavLink
            key={item.id}
            to={item.path}
            end={item.matchSubpaths !== true}
            className="og-app-nav-item og-focusable"
          >
            <AppNavLabel item={item} />
          </NavLink>
        ),
      )}
    </nav>
  );
};
