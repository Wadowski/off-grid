// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EditorBreadcrumb } from "../editor-breadcrumb/editor-breadcrumb.js";
import { ModeToggle } from "../mode-toggle/mode-toggle.js";
import { SaveIndicator } from "../save-indicator/save-indicator.js";
import { editorHeaderStyle, editorHeaderActionsStyle } from "./styles.js";
import type { EditorHeaderProps } from "./types.js";

export const EditorHeader = ({
  breadcrumb,
  mode,
  onModeChange,
  saveStatus,
  onRetrySave,
  trailing,
}: EditorHeaderProps) => (
  <div style={editorHeaderStyle} data-testid="editor-header">
    <EditorBreadcrumb label={breadcrumb} />
    <div style={editorHeaderActionsStyle}>
      {saveStatus === null ? null : <SaveIndicator status={saveStatus} onRetry={onRetrySave} />}
      <ModeToggle mode={mode} onChange={onModeChange} />
      {trailing}
    </div>
  </div>
);
