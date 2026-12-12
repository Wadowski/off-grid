// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext } from "react";
import { MentionNamesContext } from "../../mention-names-context.js";
import { mapMentionChildren } from "./map-mention-children.js";
import type { MentionTextProps } from "./types.js";

export const MentionText = ({ children }: MentionTextProps) => {
  const names = useContext(MentionNamesContext);
  return <>{mapMentionChildren(children, names)}</>;
};
