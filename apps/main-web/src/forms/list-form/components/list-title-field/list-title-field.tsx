// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, TextField } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { ListMentionPicker } from "../../../../mentions/components/list-mention-picker/list-mention-picker.js";
import { useMentionInput } from "../../../../mentions/use-mention-input.js";
import { listFormFieldStyle } from "../../styles.js";
import type { ListTitleFieldProps } from "../../types.js";

export const ListTitleField = ({
  testId,
  value,
  errorTextId,
  mentionables,
  onChange,
}: ListTitleFieldProps) => {
  const { t } = useTranslation();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const mention = useMentionInput({ value, onChange, mentionables });

  return (
    <div style={listFormFieldStyle}>
      <TextField
        {...mention.inputProps}
        data-testid={testId}
        name="title"
        value={value}
        placeholder={t("lists.create.titlePlaceholder")}
        autoFocus
        onFocus={(event) => event.currentTarget.select()}
        onKeyDown={mention.handleKeyDown}
        label={<Text variant="label" textId="lists.create.title" />}
        labelAside={<Text variant="status" textId="lists.create.required" />}
        error={
          errorTextId === undefined ? undefined : (
            <Text variant="error" role="alert" textId={errorTextId} />
          )
        }
      />
      <ListMentionPicker
        {...mention.picker}
        anchor="flow"
        placement={phone ? "phone" : "desktop"}
      />
    </div>
  );
};
