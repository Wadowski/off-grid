// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, Tree } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { moveTargetGroupStyle } from "./styles.js";
import type { MoveTargetGroupProps } from "./types.js";

export const MoveTargetGroup = ({ section, selectedFolderId, onSelect }: MoveTargetGroupProps) => {
  const { t } = useTranslation();
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  return (
    <div style={moveTargetGroupStyle} data-testid={`note-move-group-${section.owner}`}>
      {section.familyName === null ? (
        <Text variant="caption" textId="notes.move.personal" />
      ) : (
        <Text variant="caption" value={section.familyName} />
      )}
      <Button
        variant="ghost"
        disabled={section.noFolderDisabled}
        aria-pressed={selectedFolderId === null}
        onClick={() => onSelect(null)}
        data-testid={`note-move-no-folder-${section.owner}`}
      >
        <Text variant="body" textId="notes.move.noFolder" />
      </Button>
      <Tree
        label={t("notes.move.folders")}
        nodes={section.nodes}
        expandedIds={expandedIds}
        selectedId={selectedFolderId ?? null}
        onSelect={onSelect}
        onToggle={toggle}
        testId={`note-move-tree-${section.owner}`}
      />
    </div>
  );
};
