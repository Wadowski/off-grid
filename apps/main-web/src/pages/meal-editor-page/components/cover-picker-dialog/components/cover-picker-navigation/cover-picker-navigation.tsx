// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, ChoiceChips, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { DriveName } from "./components/drive-name/drive-name.js";
import { pickerRowStyle } from "./styles.js";
import type { CoverPickerNavigationProps } from "./types.js";

export const CoverPickerNavigation = ({
  drives,
  drive,
  trail,
  folders,
  onOpenDrive,
  onOpenTrail,
}: CoverPickerNavigationProps) => {
  const { t } = useTranslation();

  return (
    <>
      <div role="group" aria-label={t("food.coverPhoto.drives")}>
        <ChoiceChips
          testIdPrefix="cover-picker-drive"
          choices={drives.map((candidate) =>
            candidate.familyId === null
              ? { code: candidate.id, textId: "food.coverPhoto.myFiles" }
              : { code: candidate.id, label: candidate.name },
          )}
          selected={drive === undefined ? [] : [drive.id]}
          onToggle={onOpenDrive}
        />
      </div>
      {drive === undefined ? null : (
        <nav aria-label={t("food.coverPhoto.folderPath")} style={pickerRowStyle}>
          <Button
            variant="ghost"
            size="small"
            data-testid="cover-picker-root"
            onClick={() => onOpenTrail([])}
          >
            <DriveName drive={drive} />
          </Button>
          {trail.map((folder, index) => (
            <Button
              key={folder.id}
              variant="ghost"
              size="small"
              data-testid="cover-picker-crumb"
              onClick={() => onOpenTrail(trail.slice(0, index + 1))}
            >
              <Text variant="link" value={`/ ${folder.name}`} />
            </Button>
          ))}
        </nav>
      )}
      {folders.length === 0 ? null : (
        <div style={pickerRowStyle}>
          {folders.map((folder) => (
            <Button
              key={folder.id}
              variant="secondary"
              size="small"
              data-testid="cover-picker-folder"
              onClick={() => onOpenTrail([...trail, { id: folder.id, name: folder.name }])}
            >
              <MaterialIcon name="folder" size="18px" color="currentColor" />
              <Text variant="action" value={folder.name} />
            </Button>
          ))}
        </div>
      )}
    </>
  );
};
