// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "../files/types.js";
import type { LinkSubject } from "../relations/types.js";

export type LinkPickerTargetType = "calendar-event" | "file" | "note";

export type LinkPickerTypeTextId =
  "linkPicker.type.calendar-event" | "linkPicker.type.file" | "linkPicker.type.note";

export type LinkPickerSearchLabelTextId =
  | "linkPicker.searchLabel.calendar-event"
  | "linkPicker.searchLabel.file"
  | "linkPicker.searchLabel.note";

export type LinkPickerPick = {
  readonly targetType: LinkPickerTargetType;
  readonly targetId: string;
  readonly familyId: Drive["familyId"];
  readonly label: string;
};

export type LinkedIdsByType = Readonly<Record<LinkPickerTargetType, ReadonlySet<string>>>;

export type LinkPickerProps = {
  readonly subject: LinkSubject | null;
  readonly targetTypes: readonly LinkPickerTargetType[];
  readonly familyId: Drive["familyId"];
  readonly linkedIdsByType: LinkedIdsByType;
  readonly onLinked: () => void;
  readonly onPick?: (pick: LinkPickerPick) => void;
  readonly onClose: () => void;
};

export type LinkPickerSourceProps = {
  readonly searchText: string;
  readonly familyId: Drive["familyId"];
  readonly linkedIds: ReadonlySet<string>;
  readonly excludedId: string | null;
  readonly linking: boolean;
  readonly onChoose: (targetId: string, targetFamilyId: Drive["familyId"], label: string) => void;
};

export type LinkPickerMessageTextId =
  | "linkPicker.empty.calendar-event"
  | "linkPicker.empty.file"
  | "linkPicker.emptySearch.calendar-event"
  | "linkPicker.emptySearch.file"
  | "linkPicker.emptySearch.note"
  | "linkPicker.empty.note"
  | "linkPicker.drives.none"
  | "linkPicker.loadFailed.calendar-event"
  | "linkPicker.loadFailed.file"
  | "linkPicker.loadFailed.note"
  | "linkPicker.loadFailed.sharedNote";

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
