// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useState } from "react";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { useKeyboardInset } from "../../../../../../notes/editor/use-keyboard-inset.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { revealLinkedItems } from "../../../../../../notes/links/reveal-linked-items.js";
import { useNoteLinkItems } from "../../../../../../notes/links/use-note-link-items.js";
import { canShareNote } from "../../../../../../notes/shares/can-share-note.js";
import { useNoteShares } from "../../../../../../notes/shares/use-note-shares.js";
import { BacklinksChip } from "../backlinks-chip/backlinks-chip.js";
import { ConflictNotice } from "../conflict-notice/conflict-notice.js";
import { EditorFooter } from "../editor-footer/editor-footer.js";
import { EditorHeader } from "../editor-header/editor-header.js";
import { FormattingToolbar } from "../formatting-toolbar/formatting-toolbar.js";
import { MarkdownPreview } from "../markdown-preview/markdown-preview.js";
import { MobileEditorHeader } from "../mobile-editor-header/mobile-editor-header.js";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { NoteEditorActions } from "../note-editor-actions/note-editor-actions.js";
import { NoteLinksSection } from "../note-links-section/note-links-section.js";
import { NoteShareDialog } from "../note-share-dialog/note-share-dialog.js";
import { NoteTitleField } from "../note-title-field/note-title-field.js";
import { RawEditor } from "../raw-editor/raw-editor.js";
import { SaveIndicator } from "../save-indicator/save-indicator.js";
import { ShareButton } from "../share-button/share-button.js";
import { SharedChip } from "../shared-chip/shared-chip.js";
import {
  mobileNoteEditorBodyStyle,
  mobileSaveRowStyle,
  mobileTopBarStyle,
  noteEditorBodyStyle,
  noteEditorStackStyle,
} from "./styles.js";
import { TOOLBAR_DOCKED_CLEARANCE } from "./constants.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  owner,
  folder,
  noteId,
  familyId,
  draft,
  readOnly,
  saveStatus,
  breadcrumb,
  ownerLabel,
  isFamily,
  phone,
  backTarget,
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
  const canManage = canShareNote(note.access, isFamily) && note.deletedAt === null;
  const [shareOpen, setShareOpen] = useState(false);
  const shareFamilyId = familyId ?? undefined;
  const sharing = useNoteShares(note.id, shareFamilyId, canManage, () => setShareOpen(false));
  const shareButton = canManage ? <ShareButton onClick={() => setShareOpen(true)} /> : null;
  const links = useNoteLinkItems(noteId, familyId, readOnly === false);
  const isNarrow = useIsNarrow();
  const linkCount = links.status === "ready" ? links.items.length : 0;
  const keyboardInset = useKeyboardInset(phone && toolbarVisible);
  const visibleSaveStatus = readOnly ? null : saveStatus;
  const dockedBottom = `calc(${TOOLBAR_DOCKED_CLEARANCE} + ${keyboardInset}px)`;
  return (
    <div
      style={
        phone ? mobileNoteEditorBodyStyle(toolbarVisible ? dockedBottom : "0") : noteEditorBodyStyle
      }
      data-testid="note-editor-body"
    >
      {phone ? (
        <div style={mobileTopBarStyle}>
          <MobileEditorHeader
            backTo={backTarget.to}
            backLabel={backTarget.label}
            mode={formatting.mode}
            onModeChange={formatting.setMode}
            trailing={
              <>
                {shareButton}
                {readOnly ? null : (
                  <NoteEditorActions
                    note={note}
                    owner={owner}
                    folder={folder}
                    onFlush={onFlush}
                    onDone={onReload}
                  />
                )}
              </>
            }
          />
          {visibleSaveStatus === null ? null : (
            <div style={mobileSaveRowStyle}>
              <SaveIndicator status={visibleSaveStatus} onRetry={onFlush} />
            </div>
          )}
        </div>
      ) : (
        <EditorHeader
          breadcrumb={breadcrumb}
          mode={formatting.mode}
          onModeChange={formatting.setMode}
          saveStatus={visibleSaveStatus}
          onRetrySave={onFlush}
          trailing={
            <>
              {shareButton}
              <BacklinksChip count={linkCount} onActivate={revealLinkedItems} />
              {readOnly ? null : (
                <NoteEditorActions
                  note={note}
                  owner={owner}
                  folder={folder}
                  onFlush={onFlush}
                  onDone={onReload}
                />
              )}
            </>
          }
        />
      )}
      {saveStatus === "conflict" ? (
        <ConflictNotice onReload={onReload} onKeepCopy={onKeepCopy} />
      ) : null}
      {readOnly ? <Text variant="caption" textId="notes.editor.readOnly" /> : null}
      <div style={noteEditorStackStyle}>
        <NoteMetaLine
          isFamily={isFamily}
          ownerLabel={ownerLabel}
          trailing={
            canManage && sharing.shares.length > 0 ? (
              <SharedChip onClick={() => setShareOpen(true)} />
            ) : null
          }
        />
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
        {toolbarVisible && !phone ? (
          <FormattingToolbar
            onFormat={formatting.applyToolbarFormat}
            onLink={formatting.insertLink}
          />
        ) : null}
      </div>
      {toolbarVisible && phone ? (
        <FormattingToolbar
          onFormat={formatting.applyToolbarFormat}
          onLink={formatting.insertLink}
          docked
          keyboardInset={keyboardInset}
        />
      ) : null}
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
        linkAction={
          readOnly === false
            ? {
                noteId,
                familyId,
                linkedFileIds: links.linkedFileIds,
                linkedEventIds: links.linkedEventIds,
                onLinked: links.reload,
              }
            : null
        }
      />
      <EditorFooter tags={note.tags} createdAt={note.createdAt} />
      {shareOpen ? (
        <NoteShareDialog
          isFamily={isFamily}
          ownerLabel={ownerLabel}
          familyId={shareFamilyId}
          sharing={sharing}
          onClose={() => setShareOpen(false)}
        />
      ) : null}
    </div>
  );
};
