// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { LinkEventPicker } from "../../../../../../files/components/link-event-picker/link-event-picker.js";
import type { LinkItemActionProps } from "./types.js";

export const LinkItemAction = ({
  fileId,
  familyId,
  linkedEventIds,
  fullWidth,
  onLinked,
}: LinkItemActionProps) => {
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
        fullWidth={fullWidth}
        data-testid="file-links-add"
        onClick={() => setOpen(true)}
      >
        <MaterialIcon name="add" size="20px" color="currentColor" />
        <Text variant="action" textId="files.links.add" />
      </Button>
      {open ? (
        <LinkEventPicker
          fileId={fileId}
          familyId={familyId}
          linkedEventIds={linkedEventIds}
          onLinked={onLinked}
          onClose={close}
        />
      ) : null}
    </>
  );
};
