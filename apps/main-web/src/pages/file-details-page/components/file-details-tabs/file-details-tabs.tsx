// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SegmentedControl, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { TabLabel } from "./components/tab-label/tab-label.js";
import type { FileDetailsTab, FileDetailsTabsProps } from "./types.js";

export const FileDetailsTabs = ({
  value,
  linkCount,
  activityCount,
  onChange,
}: FileDetailsTabsProps) => {
  const { t } = useTranslation();

  return (
    <SegmentedControl<FileDetailsTab>
      label={t("files.details.tabs.label")}
      value={value}
      onChange={onChange}
      options={[
        {
          value: "details",
          label: <Text variant="action" element="span" textId="files.details.tabs.details" />,
        },
        {
          value: "links",
          label: (
            <TabLabel
              textId="files.details.tabs.links"
              count={linkCount}
              countTestId="file-details-links-count"
            />
          ),
        },
        {
          value: "activity",
          label: (
            <TabLabel
              textId="files.details.tabs.activity"
              count={activityCount}
              countTestId="file-details-activity-count"
            />
          ),
        },
      ]}
    />
  );
};
