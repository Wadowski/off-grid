// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useState, type FormEvent } from "react";
import { ListTitleField } from "./components/list-title-field/list-title-field.js";
import { LIST_TITLE_ERROR_TEXT_IDS } from "./constants.js";
import { listFormActionsStyle, listFormStyle } from "./styles.js";
import type { ListTitleError, ListTitleFormProps } from "./types.js";
import { validateListTitle } from "./validate-list-title.js";

export const ListTitleForm = ({
  copy,
  initialTitle = "",
  status,
  errorTextId,
  mentionables,
  fields,
  onSubmit,
  onCancel,
  onDirtyChange,
}: ListTitleFormProps) => {
  const [title, setTitle] = useState(initialTitle);
  const [titleError, setTitleError] = useState<ListTitleError | undefined>(undefined);
  const isSubmitting = status === "submitting";

  const changeTitle = (value: string) => {
    setTitle(value);
    onDirtyChange(value !== initialTitle);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const error = validateListTitle(title);
    setTitleError(error);
    if (error === undefined && !isSubmitting) {
      onSubmit(title.trim());
    }
  };

  return (
    <form
      data-testid={`${copy.testIdPrefix}-form`}
      style={listFormStyle}
      onSubmit={handleSubmit}
      noValidate
    >
      <ListTitleField
        testId={`${copy.testIdPrefix}-title`}
        value={title}
        errorTextId={titleError === undefined ? undefined : LIST_TITLE_ERROR_TEXT_IDS[titleError]}
        mentionables={mentionables}
        onChange={changeTitle}
      />
      {fields}
      {errorTextId === null ? null : (
        <div role="alert">
          <Text variant="error" textId={errorTextId} />
        </div>
      )}
      <div style={listFormActionsStyle}>
        <Button
          type="button"
          variant="ghost"
          data-testid={`${copy.testIdPrefix}-cancel`}
          onClick={onCancel}
        >
          <Text variant="action" textId="lists.create.cancel" />
        </Button>
        <Button
          type="submit"
          variant="primary"
          data-testid={`${copy.testIdPrefix}-submit`}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          <Text
            variant="action"
            textId={isSubmitting ? copy.submittingTextId : copy.submitTextId}
          />
        </Button>
      </div>
    </form>
  );
};
