// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListType } from "@offgrid/contracts";
import type { ReactNode } from "react";
import type { MentionablesWithRefresh } from "../../mentions/types.js";
import type { FamilySummary } from "../../types.js";

export type ListFormStatus = "idle" | "submitting" | "failed";

export type ListTitleError = "required" | "tooLong";

export type ListFormErrorTextId =
  "lists.create.failed" | "lists.rename.failed" | "lists.rename.conflict";

export type ListTitleFormCopy = {
  readonly testIdPrefix: "new-list" | "rename-list";
  readonly submitTextId: "lists.create.submit" | "lists.rename.submit";
  readonly submittingTextId: "lists.create.submitting" | "lists.rename.submitting";
};

export type ListTitleFormProps = {
  readonly copy: ListTitleFormCopy;
  readonly initialTitle?: string;
  readonly status: ListFormStatus;
  readonly errorTextId: ListFormErrorTextId | null;
  readonly mentionables: MentionablesWithRefresh;
  readonly fields?: ReactNode;
  readonly onSubmit: (title: string) => void;
  readonly onCancel: () => void;
  readonly onDirtyChange: (dirty: boolean) => void;
};

export type ListTitleFieldProps = {
  readonly testId: string;
  readonly value: string;
  readonly errorTextId: "lists.create.titleRequired" | "lists.create.titleTooLong" | undefined;
  readonly mentionables: MentionablesWithRefresh;
  readonly onChange: (value: string) => void;
};

export type ListTypeFieldProps = {
  readonly value: ListType;
  readonly onChange: (value: ListType) => void;
};

export type ListSpaceFieldProps = {
  readonly familyId: string | null;
  readonly families: readonly FamilySummary[];
  readonly onChange: (familyId: string | null) => void;
};
