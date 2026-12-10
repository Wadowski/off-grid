// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { revealLinkedItems } from "../../../../../../notes/links/reveal-linked-items.js";
import { useNoteLinkItems } from "../../../../../../notes/links/use-note-link-items.js";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { BacklinksChip } from "../backlinks-chip/backlinks-chip.js";
import { ConflictNotice } from "../conflict-notice/conflict-notice.js";
import { EditorFooter } from "../editor-footer/editor-footer.js";
import { EditorHeader } from "../editor-header/editor-header.js";
import { FormattingToolbar } from "../formatting-toolbar/formatting-toolbar.js";
import { MarkdownPreview } from "../markdown-preview/markdown-preview.js";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { NoteLinksSection } from "../note-links-section/note-links-section.js";
import { NoteTitleField } from "../note-title-field/note-title-field.js";
import { RawEditor } from "../raw-editor/raw-editor.js";
import { noteEditorBodyStyle, noteEditorStackStyle } from "./styles.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  noteId,
  familyId,
  draft,
  readOnly,
  saveStatus,
  breadcrumb,
  ownerLabel,
  isFamily,
  onSetTitle,
  onSetContent,
  onFlush,
  canToggleTodo,
  onToggleTodo,
  onReload,
  onKeepCopy,
}: NoteEditorBodyProps) => {
  const formatting = useNoteFormatting(draft.content, onSetContent);
  const toolbarVisible = readOnly === false;
  const links = useNoteLinkItems(noteId, familyId, readOnly === false);
  const isNarrow = useIsNarrow();
  const linkCount = links.status === "ready" ? links.items.length : 0;
  return (
    <div style={noteEditorBodyStyle} data-testid="note-editor-body">
      <EditorHeader
        breadcrumb={breadcrumb}
        mode={formatting.mode}
        onModeChange={formatting.setMode}
        saveStatus={readOnly ? null : saveStatus}
        onRetrySave={onFlush}
        trailing={<BacklinksChip count={linkCount} onActivate={revealLinkedItems} />}
      />
      {saveStatus === "conflict" ? (
        <ConflictNotice onReload={onReload} onKeepCopy={onKeepCopy} />
      ) : null}
      {readOnly ? <Text variant="caption" textId="notes.editor.readOnly" /> : null}
      <div style={noteEditorStackStyle}>
        <NoteMetaLine isFamily={isFamily} ownerLabel={ownerLabel} />
        <NoteTitleField
          title={draft.title}
          readOnly={readOnly || formatting.mode === "preview"}
          onChange={onSetTitle}
          onBlur={onFlush}
        />
        {formatting.mode === "preview" ? (
          <MarkdownPreview
            content={draft.content}
            todo={{ enabled: canToggleTodo, onToggle: onToggleTodo }}
          />
        ) : (
          <RawEditor
            content={draft.content}
            readOnly={readOnly}
            textareaRef={formatting.textareaRef}
            onChange={onSetContent}
            onBlur={() => handleRawBlur(formatting.rememberSelection, onFlush)}
            onSelect={formatting.rememberSelection}
            onKeyDown={(event) =>
              handleRawKeyDown(event, { readOnly, insertLink: formatting.insertLink })
            }
          />
        )}
        {toolbarVisible ? (
          <FormattingToolbar
            onFormat={formatting.applyToolbarFormat}
            onLink={formatting.insertLink}
          />
        ) : null}
      </div>
      <NoteLinksSection
        status={links.status}
        items={links.items}
        variant={isNarrow ? "compact" : "full"}
        retry={links.retry}
        removeTarget={links.removeTarget}
        familyId={familyId}
        cancelRemove={links.cancelRemove}
        onRemoved={() => {
          links.cancelRemove();
          links.reload();
        }}
      />
      <EditorFooter tags={note.tags} createdAt={note.createdAt} />
    </div>
  );
};
