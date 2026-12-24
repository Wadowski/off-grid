// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LIST_TITLE_MAX_LENGTH } from "@offgrid/contracts";
import { Button, SegmentedControl, Select, Text, TextField } from "@offgrid/ui";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { LIST_TYPE_OPTIONS, PERSONAL_PLACE_VALUE } from "./constants.js";
import { listFormActionsStyle, listFormGroupStyle, listFormStyle } from "./styles.js";
import type { ListFormProps } from "./types.js";

export const ListForm = ({
  families,
  defaults,
  status,
  onSubmit,
  onCancel,
  onDirtyChange,
}: ListFormProps) => {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [listType, setListType] = useState(defaults.listType);
  const [familyId, setFamilyId] = useState(defaults.familyId);
  const [nameMissing, setNameMissing] = useState(false);
  const isSaving = status === "saving";
  const placeOptions = [
    { value: PERSONAL_PLACE_VALUE, labelTextId: "lists.create.wherePersonal" as const },
    ...families.map((family) => ({ value: family.id, label: family.name })),
  ];

  const changeName = (value: string) => {
    setName(value);
    setNameMissing(false);
    onDirtyChange(value.trim() !== "");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = name.trim();
    setNameMissing(title === "");
    if (title === "" || isSaving) {
      return;
    }
    await onSubmit({ title, listType, familyId });
  };

  return (
    <form data-testid="new-list-form" style={listFormStyle} onSubmit={handleSubmit} noValidate>
      <TextField
        data-testid="new-list-name"
        name="name"
        autoFocus
        maxLength={LIST_TITLE_MAX_LENGTH}
        value={name}
        placeholder={t("lists.create.namePlaceholder")}
        label={<Text variant="label" textId="lists.create.nameLabel" />}
        error={
          nameMissing ? (
            <Text variant="error" role="alert" textId="lists.create.nameRequired" />
          ) : undefined
        }
        onChange={(event) => changeName(event.target.value)}
      />
      <div style={listFormGroupStyle}>
        <Text variant="label" textId="lists.create.typeLabel" />
        <SegmentedControl
          labelTextId="lists.create.typeLabel"
          options={LIST_TYPE_OPTIONS}
          value={listType}
          onChange={setListType}
          size="tall"
        />
      </div>
      {families.length === 0 ? null : (
        <div style={listFormGroupStyle}>
          <Text variant="label" textId="lists.create.whereLabel" />
          <Select
            data-testid="new-list-where"
            labelTextId="lists.create.whereLabel"
            variant="field"
            options={placeOptions}
            value={familyId ?? PERSONAL_PLACE_VALUE}
            onChange={(event) =>
              setFamilyId(event.target.value === PERSONAL_PLACE_VALUE ? null : event.target.value)
            }
          />
        </div>
      )}
      {status === "failed" ? (
        <div role="alert">
          <Text variant="error" textId="lists.create.failed" />
        </div>
      ) : null}
      <div style={listFormActionsStyle}>
        <Button type="button" variant="ghost" data-testid="new-list-cancel" onClick={onCancel}>
          <Text variant="action" textId="lists.create.cancel" />
        </Button>
        <Button
          type="submit"
          variant="primary"
          data-testid="new-list-submit"
          disabled={isSaving}
          aria-busy={isSaving}
        >
          <Text
            variant="action"
            textId={isSaving ? "lists.create.submitting" : "lists.create.submit"}
          />
        </Button>
      </div>
    </form>
  );
};
