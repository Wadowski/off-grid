// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { LinkPicker } from "../../../../../../../../link-picker/link-picker.js";
import type { LinkPickerTargetType } from "../../../../../../../../link-picker/types.js";
import { NoteLinkChooser } from "./components/note-link-chooser/note-link-chooser.js";
import type { NoteLinkAction } from "../../types.js";

export const NoteLinkAdd = ({
  noteId,
  familyId,
  linkedFileIds,
  linkedEventIds,
  onLinked,
}: NoteLinkAction) => {
  const addRef = useRef<HTMLButtonElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [targetType, setTargetType] = useState<LinkPickerTargetType | null>(null);

  const cancelChoosing = () => {
    setChoosing(false);
    addRef.current?.focus();
  };

  const closePicker = () => {
    setTargetType(null);
    addRef.current?.focus();
  };

  return (
    <>
      <Button
        ref={addRef}
        type="button"
        variant="secondary"
        fullWidth
        data-testid="note-links-add"
        onClick={() => setChoosing(true)}
      >
        <MaterialIcon name="add" size="20px" color="currentColor" />
        <Text variant="action" textId="notes.links.add" />
      </Button>
      {choosing ? (
        <NoteLinkChooser
          onChoose={(type) => {
            setChoosing(false);
            setTargetType(type);
          }}
          onCancel={cancelChoosing}
        />
      ) : null}
      {targetType === null ? null : (
        <LinkPicker
          subject={{ type: "note", id: noteId }}
          targetType={targetType}
          familyId={familyId}
          linkedIds={targetType === "file" ? linkedFileIds : linkedEventIds}
          onLinked={onLinked}
          onClose={closePicker}
        />
      )}
    </>
  );
};
