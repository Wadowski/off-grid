// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { isApplePlatform } from "../../../../../../notes/editor/is-apple-platform.js";
import { toLinkShortcutTextId } from "../../../../../../notes/editor/to-link-shortcut-text-id.js";
import { formattingToolbarStyle, toolbarDividerStyle } from "./styles.js";
import type { FormattingToolbarProps } from "./types.js";

export const FormattingToolbar = ({ onFormat, onLink }: FormattingToolbarProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="toolbar"
      aria-label={t("notes.editor.toolbarLabel")}
      style={formattingToolbarStyle}
      data-testid="formatting-toolbar"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ariaLabelTextId="notes.editor.bold"
        data-testid="toolbar-bold"
        onClick={() => onFormat("bold")}
      >
        <MaterialIcon name="format_bold" size="20px" color="currentColor" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ariaLabelTextId="notes.editor.italic"
        data-testid="toolbar-italic"
        onClick={() => onFormat("italic")}
      >
        <MaterialIcon name="format_italic" size="20px" color="currentColor" />
      </Button>
      <span aria-hidden="true" style={toolbarDividerStyle} />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ariaLabelTextId="notes.editor.heading"
        data-testid="toolbar-heading"
        onClick={() => onFormat("heading")}
      >
        <MaterialIcon name="title" size="20px" color="currentColor" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ariaLabelTextId="notes.editor.taskList"
        data-testid="toolbar-task-list"
        onClick={() => onFormat("taskList")}
      >
        <MaterialIcon name="checklist" size="20px" color="currentColor" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        ariaLabelTextId="notes.editor.codeBlock"
        data-testid="toolbar-code-block"
        onClick={() => onFormat("codeBlock")}
      >
        <MaterialIcon name="code_blocks" size="20px" color="currentColor" />
      </Button>
      <span aria-hidden="true" style={toolbarDividerStyle} />
      <Button
        type="button"
        variant="ghost"
        size="small"
        data-testid="toolbar-link"
        onClick={onLink}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Text variant="caption" textId={toLinkShortcutTextId(isApplePlatform())} />
      </Button>
    </div>
  );
};
