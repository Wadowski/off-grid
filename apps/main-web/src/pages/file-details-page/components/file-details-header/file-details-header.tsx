// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { RouteMotionLink } from "../../../../route-transitions/route-motion-link/route-motion-link.js";
import { fileDetailsBackLinkStyle, fileDetailsHeaderStyle } from "./styles.js";
import type { FileDetailsHeaderProps } from "./types.js";

export const FileDetailsHeader = ({ backTarget }: FileDetailsHeaderProps) => {
  const { t } = useTranslation();

  return (
    <header style={fileDetailsHeaderStyle} data-testid="file-details-header">
      {backTarget === null ? null : (
        <RouteMotionLink
          motion="slide-back"
          to={backTarget.to}
          className="og-focusable"
          aria-label={t("files.details.back", { name: backTarget.name })}
          style={fileDetailsBackLinkStyle}
          data-testid="file-details-back"
        >
          <MaterialIcon name="arrow_back" size="24px" color={cssVar("color-primary")} />
        </RouteMotionLink>
      )}
      <Text variant="heading" textId="files.details.heading" />
    </header>
  );
};
