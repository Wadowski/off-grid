// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { useMinimumSkeletonTime } from "../../../../async-resource/use-minimum-skeleton-time.js";
import { DriveSwitcherSkeleton } from "./components/drive-switcher-skeleton/drive-switcher-skeleton.js";
import { DriveSwitcherGroup } from "./components/drive-switcher-group/drive-switcher-group.js";
import { DriveSwitcherTrashLink } from "./components/drive-switcher-trash-link/drive-switcher-trash-link.js";
import { toTrashPath } from "../../../../files/to-trash-path.js";
import { splitDrivesByKind } from "./split-drives-by-kind.js";
import {
  driveSwitcherCountStyle,
  driveSwitcherErrorStyle,
  driveSwitcherHeaderStyle,
  driveSwitcherNavStyle,
  driveSwitcherStyle,
  driveSwitcherTitleStyle,
} from "./styles.js";
import type { DriveSwitcherProps } from "./types.js";

export const DriveSwitcher = ({
  drives,
  status,
  errorTextId,
  activeDriveId,
  trashActive = false,
  onRetry,
}: DriveSwitcherProps) => {
  const { t } = useTranslation();
  const { personal, family } = splitDrivesByKind(drives);
  const driveMarkedActive = trashActive ? null : activeDriveId;
  const shownStatus = useMinimumSkeletonTime(status);

  return (
    <aside
      style={driveSwitcherStyle}
      aria-label={t("files.drives.nav")}
      data-testid="drive-switcher"
    >
      <div style={driveSwitcherHeaderStyle}>
        <div style={driveSwitcherTitleStyle}>
          <MaterialIcon name="database" size="20px" color={cssVar("color-primary")} />
          <Text variant="subheading" element="span" textId="files.drives.heading" />
        </div>
        {shownStatus === "ready" ? (
          <Text
            variant="label"
            element="span"
            textId="files.drives.count"
            values={{ count: drives.length }}
            style={driveSwitcherCountStyle}
            data-testid="drive-switcher-count"
          />
        ) : null}
      </div>
      <nav
        aria-label={t("files.drives.nav")}
        aria-busy={shownStatus === "loading"}
        style={driveSwitcherNavStyle}
      >
        {shownStatus === "loading" && <DriveSwitcherSkeleton />}
        {shownStatus === "failed" && (
          <div style={driveSwitcherErrorStyle}>
            <Text
              variant="error"
              role="alert"
              textId={errorTextId ?? "files.errors.failed"}
              data-testid="drive-switcher-error"
            />
            <Button variant="secondary" onClick={onRetry} data-testid="drive-switcher-retry">
              <Text variant="action" textId="files.folder.retry" />
            </Button>
          </div>
        )}
        {shownStatus === "ready" && (
          <>
            <DriveSwitcherGroup
              captionTextId="files.drives.personal"
              drives={personal}
              activeDriveId={driveMarkedActive}
            />
            <DriveSwitcherGroup
              captionTextId="files.drives.family"
              captionValues={{ count: family.length }}
              drives={family}
              activeDriveId={driveMarkedActive}
              emptyTextId="files.drives.emptyFamily"
            />
            {activeDriveId === null ? null : (
              <DriveSwitcherTrashLink to={toTrashPath(activeDriveId)} active={trashActive} />
            )}
          </>
        )}
      </nav>
    </aside>
  );
};
