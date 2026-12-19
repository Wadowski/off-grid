// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { RailLink } from "../../../rail-link.js";
import { Text } from "../../../../text/text.js";
import type { SectionLinkProps } from "./types.js";

export const SectionLink = ({ link, renderLink }: SectionLinkProps) => (
  <RailLink
    icon={link.icon}
    selected={link.selected}
    count={link.count}
    testId={link.testId}
    renderLink={(props) => renderLink(link.to, props)}
  >
    <Text variant="body" element="span" textId={link.labelTextId} />
  </RailLink>
);
