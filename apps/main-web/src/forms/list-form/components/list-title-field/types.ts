// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionablesWithRefresh } from "../../../../mentions/types.js";
import type { LIST_TITLE_ERROR_TEXT_IDS } from "../../constants.js";
import type { ListTitleError } from "../../types.js";

export type ListTitleFieldProps = {
  readonly testId: string;
  readonly value: string;
  readonly errorTextId: (typeof LIST_TITLE_ERROR_TEXT_IDS)[ListTitleError] | undefined;
  readonly mentionables: MentionablesWithRefresh;
  readonly onChange: (value: string) => void;
};
