// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { useRef, useState } from "react";
import { LinkFilePicker } from "../../../../files/components/link-file-picker/link-file-picker.js";
import type { LinkFileActionProps } from "./types.js";

export const LinkFileAction = ({
  eventId,
  eventFamilyId,
  linkedFileIds,
  onLinked,
}: LinkFileActionProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const closePicker = () => {
    setPickerOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <Button
        ref={buttonRef}
        type="button"
        variant="secondary"
        fullWidth
        data-testid="event-links-add"
        onClick={() => setPickerOpen(true)}
      >
        <MaterialIcon name="add" size="18px" color={cssVar("color-primary")} />
        <Text variant="action" textId="calendar.eventDetails.links.add" />
      </Button>
      {pickerOpen ? (
        <LinkFilePicker
          eventId={eventId}
          eventFamilyId={eventFamilyId}
          linkedFileIds={linkedFileIds}
          onLinked={onLinked}
          onClose={closePicker}
        />
      ) : null}
    </>
  );
};
