// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "../files/types.js";
import type { LinkSubject } from "../relations/types.js";

export type LinkPickerTargetType = "calendar-event" | "file";

export type LinkPickerTitleTextId = "linkPicker.title.calendar-event" | "linkPicker.title.file";

export type LinkPickerSearchLabelTextId =
  "linkPicker.searchLabel.calendar-event" | "linkPicker.searchLabel.file";

export type LinkPickerProps = {
  readonly subject: LinkSubject;
  readonly targetType: LinkPickerTargetType;
  readonly familyId: Drive["familyId"];
  readonly linkedIds: ReadonlySet<string>;
  readonly onLinked: () => void;
  readonly onClose: () => void;
};

export type LinkPickerSourceProps = {
  readonly searchText: string;
  readonly familyId: Drive["familyId"];
  readonly linkedIds: ReadonlySet<string>;
  readonly linking: boolean;
  readonly onChoose: (targetId: string, targetFamilyId: Drive["familyId"]) => void;
};

export type LinkPickerMessageTextId =
  | "linkPicker.empty.calendar-event"
  | "linkPicker.empty.file"
  | "linkPicker.emptySearch.calendar-event"
  | "linkPicker.emptySearch.file"
  | "linkPicker.drives.none"
  | "linkPicker.loadFailed.calendar-event"
  | "linkPicker.loadFailed.file";

export type LinkPickerStatusProps =
  | { readonly kind: "loading" }
  | {
      readonly kind: "failed";
      readonly textId: LinkPickerMessageTextId;
      readonly onRetry: () => Promise<void>;
    }
  | {
      readonly kind: "message";
      readonly textId: LinkPickerMessageTextId;
      readonly testId: string;
    };
