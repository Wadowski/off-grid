// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { KeyboardEvent, Ref } from "react";

export type RawEditorProps = {
  readonly content: string;
  readonly readOnly: boolean;
  readonly textareaRef: Ref<HTMLTextAreaElement>;
  readonly onChange: (content: string) => void;
  readonly onBlur: () => void;
  readonly onSelect: () => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
};
