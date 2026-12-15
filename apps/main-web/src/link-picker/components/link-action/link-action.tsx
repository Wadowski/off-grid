// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { LINK_PICKER_TITLE_TEXT_IDS } from "../../constants.js";
import { LinkPicker } from "../../link-picker.js";
import type { LinkActionProps } from "./types.js";

export const LinkAction = ({
  testId,
  subject,
  targetType,
  familyId,
  linkedIds,
  onLinked,
  onPick,
}: LinkActionProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="secondary"
        fullWidth
        data-testid={testId}
        onClick={() => setOpen(true)}
      >
        <MaterialIcon name="add" size="20px" color="currentColor" />
        <Text variant="action" textId={LINK_PICKER_TITLE_TEXT_IDS[targetType]} />
      </Button>
      {open ? (
        <LinkPicker
          subject={subject}
          targetType={targetType}
          familyId={familyId}
          linkedIds={linkedIds}
          onLinked={onLinked}
          onPick={onPick}
          onClose={close}
        />
      ) : null}
    </>
  );
};
