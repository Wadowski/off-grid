// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListTitleFormCopy } from "./types.js";

export const NEW_LIST_FORM_COPY: ListTitleFormCopy = {
  testIdPrefix: "new-list",
  submitTextId: "lists.create.submit",
  submittingTextId: "lists.create.submitting",
};

export const RENAME_LIST_FORM_COPY: ListTitleFormCopy = {
  testIdPrefix: "rename-list",
  submitTextId: "lists.rename.submit",
  submittingTextId: "lists.rename.submitting",
};

export const LIST_TITLE_ERROR_TEXT_IDS = {
  required: "lists.create.titleRequired",
  tooLong: "lists.create.titleTooLong",
} as const;

export const PERSONAL_SPACE_VALUE = "personal";
