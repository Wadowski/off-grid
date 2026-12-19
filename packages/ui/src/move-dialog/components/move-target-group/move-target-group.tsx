// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../button/button.js";
import { Text } from "../../../text/text.js";
import { Tree } from "../../../tree/tree.js";
import { moveTargetGroupStyle } from "./styles.js";

import type { MoveTargetGroupProps } from "./types.js";

export const MoveTargetGroup = ({
  labels,
  section,
  selectedFolderId,
  onSelect,
}: MoveTargetGroupProps) => {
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
    <div style={moveTargetGroupStyle} data-testid={section.testIds.group}>
      {section.familyName === null ? (
        <Text variant="caption" textId={labels.personal} />
      ) : (
        <Text variant="caption" value={section.familyName} />
      )}
      <Button
        variant="ghost"
        disabled={section.noFolderDisabled}
        aria-pressed={selectedFolderId === null}
        onClick={() => onSelect(null)}
        data-testid={section.testIds.noFolder}
      >
        <Text variant="body" textId={labels.noFolder} />
      </Button>
      <Tree
        label={t(labels.folders)}
        nodes={section.nodes}
        expandedIds={expandedIds}
        selectedId={selectedFolderId ?? null}
        onSelect={onSelect}
        onToggle={toggle}
        testId={section.testIds.tree}
      />
    </div>
  );
};
