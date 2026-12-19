// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionPickerViewModel } from "@offgrid/ui";
import type { MentionPickerView } from "../../../../../../notes/types.js";

export const toMentionPickerViewModel = (view: MentionPickerView): MentionPickerViewModel =>
  view.kind === "list"
    ? {
        kind: "list",
        items: view.items.map((item) => ({
          key: item.person.userId,
          label: item.person.displayName,
          ambiguous: item.sharesName,
        })),
      }
    : view;
