// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, Dialog, MaterialIcon, Text, TextField } from "@offgrid/ui";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { DiscardChangesDialog } from "../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../forms/discard-changes-dialog/use-discard-guard.js";
import { useIsNarrow } from "../media/use-is-narrow.js";
import type { Drive } from "../files/types.js";
import { useLinkEntity } from "../relations/use-link-entity.js";
import { LinkPickerSource } from "./components/link-picker-source/link-picker-source.js";
import { LinkPickerTypeSwitcher } from "./components/link-picker-type-switcher/link-picker-type-switcher.js";
import { LINK_PICKER_HEADING_ID, LINK_PICKER_SEARCH_LABEL_TEXT_IDS } from "./constants.js";
import {
  linkPickerDialogStyle,
  linkPickerFooterStyle,
  linkPickerListStyle,
  linkPickerShellStyle,
} from "./styles.js";
import type { LinkPickerProps, LinkPickerSourceProps, LinkPickerTargetType } from "./types.js";
import { toExcludedLinkId } from "./to-excluded-link-id.js";

export const LinkPicker = ({
  subject,
  targetTypes,
  familyId,
  linkedIdsByType,
  onLinked,
  onPick,
  onClose,
}: LinkPickerProps) => {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const [activeType, setActiveType] = useState<LinkPickerTargetType>(
    targetTypes[0] ?? "calendar-event",
  );
  const [searchText, setSearchText] = useState("");
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty: searchText !== "",
    close: () => dialogRef.current?.close(),
  });
  const linker = useLinkEntity(subject, () => {
    onLinked();
    dialogRef.current?.close();
  });
  const linking = linker.status === "linking";
  const choose = (targetId: string, targetFamilyId: Drive["familyId"], label: string) => {
    if (subject === null) {
      onPick?.({ targetType: activeType, targetId, familyId: targetFamilyId, label });
      dialogRef.current?.close();
      return;
    }
    void linker.link(activeType, targetId, targetFamilyId);
  };
  const changeType = (targetType: LinkPickerTargetType) => {
    setActiveType(targetType);
    setSearchText("");
    linker.clearError();
  };
  const sourceProps: LinkPickerSourceProps = {
    searchText,
    familyId,
    linkedIds: linkedIdsByType[activeType],
    excludedId: toExcludedLinkId(subject, activeType),
    linking,
    onChoose: choose,
  };

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        labelledBy={LINK_PICKER_HEADING_ID}
        placement="sheet"
        dismissOnBackdropClick={!linking}
        onDismissRequest={requestClose}
        style={linkPickerDialogStyle(narrow)}
        onClose={onClose}
        testId="link-picker"
      >
        <div style={linkPickerShellStyle}>
          <h2 id={LINK_PICKER_HEADING_ID}>
            <Text variant="subheading" textId="linkPicker.action" />
          </h2>
          <LinkPickerTypeSwitcher
            targetTypes={targetTypes}
            activeType={activeType}
            onChange={changeType}
          />
          <TextField
            type="search"
            name="link-picker-search"
            value={searchText}
            autoComplete="off"
            placeholder={t("linkPicker.searchPlaceholder")}
            leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
            data-testid="link-picker-search"
            label={<Text variant="label" textId={LINK_PICKER_SEARCH_LABEL_TEXT_IDS[activeType]} />}
            onChange={(event) => setSearchText(event.target.value)}
          />
          {linker.errorTextId === null ? null : (
            <div role="alert" data-testid="link-picker-error">
              <Text variant="error" textId={linker.errorTextId} />
            </div>
          )}
          {linking ? (
            <div role="status">
              <Text variant="status" textId="linkPicker.linking" />
            </div>
          ) : null}
          <div style={linkPickerListStyle} data-testid="link-picker-list">
            <LinkPickerSource targetType={activeType} {...sourceProps} />
          </div>
          <div style={linkPickerFooterStyle}>
            <Button
              type="button"
              variant="ghost"
              data-testid="link-picker-cancel"
              onClick={() => dialogRef.current?.close()}
            >
              <Text variant="action" textId="linkPicker.cancel" />
            </Button>
          </div>
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
