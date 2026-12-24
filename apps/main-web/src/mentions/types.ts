// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RefObject } from "react";
import type { TextChangeResult } from "../text-editing/types.js";

export type MentionKeyEvent = {
  readonly key: string;
  readonly preventDefault: () => void;
  readonly stopPropagation: () => void;
};

export type LoadMentionPeople = () => Promise<readonly MentionPerson[]>;

export type MentionPerson = {
  readonly userId: string;
  readonly displayName: string;
};

export type MentionQuery = {
  readonly start: number;
  readonly caret: number;
  readonly query: string;
};

export type MentionPickerItem = {
  readonly person: MentionPerson;
  readonly sharesName: boolean;
};

export type MentionPickerView =
  | { readonly kind: "closed" }
  | { readonly kind: "loading" }
  | { readonly kind: "noOne" }
  | { readonly kind: "list"; readonly items: readonly MentionPickerItem[] };

export type Mentionables = {
  readonly status: "loading" | "ready" | "failed";
  readonly people: readonly MentionPerson[];
};

export type MentionCombobox = {
  readonly expanded: boolean;
  readonly listId: string;
  readonly activeOptionId: string | undefined;
};

export type MentionSegment =
  | { readonly kind: "text"; readonly value: string }
  | { readonly kind: "mention"; readonly name: string };

export type MentionPickerControls = {
  readonly isOpen: boolean;
  readonly itemCount: number;
  readonly moveHighlight: (step: number) => void;
  readonly pickHighlighted: () => void;
  readonly close: () => void;
};

export type MentionablesWithRefresh = Mentionables & {
  readonly refreshIfStale: () => void;
};

export type UseMentionPickerOptions = {
  readonly enabled: boolean;
  readonly content: string;
  readonly mentionables: MentionablesWithRefresh;
  readonly textareaRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  readonly commitTextResult: (result: TextChangeResult) => void;
};

export type UseMentionInputOptions = {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly mentionables: MentionablesWithRefresh;
};
