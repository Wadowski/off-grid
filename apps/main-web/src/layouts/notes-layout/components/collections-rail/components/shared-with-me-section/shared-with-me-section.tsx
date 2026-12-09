// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { RailSection } from "../rail-section/rail-section.js";

export const SharedWithMeSection = () => (
  <RailSection
    icon="group"
    heading={<Text variant="label" element="span" textId="notes.rail.sharedWithMe" />}
    testId="rail-shared-with-me"
  >
    <Text variant="caption" textId="notes.rail.sharedPlaceholder" />
  </RailSection>
);
