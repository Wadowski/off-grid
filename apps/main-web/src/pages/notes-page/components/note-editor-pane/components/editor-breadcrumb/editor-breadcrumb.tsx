// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { editorBreadcrumbStyle } from "./styles.js";
import type { EditorBreadcrumbProps } from "./types.js";

export const EditorBreadcrumb = ({ label }: EditorBreadcrumbProps) => (
  <div style={editorBreadcrumbStyle} data-testid="editor-breadcrumb">
    <Text variant="caption" textId="notes.editor.breadcrumbRoot" />
    <MaterialIcon name="chevron_right" size="16px" color={cssVar("color-muted")} />
    {label === null ? null : label.kind === "smartView" ? (
      <Text variant="label" textId={label.textId} />
    ) : (
      <Text variant="label" value={label.name} />
    )}
  </div>
);
