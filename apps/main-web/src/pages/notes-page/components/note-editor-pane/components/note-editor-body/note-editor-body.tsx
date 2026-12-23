// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { type KeyboardEvent, useState } from "react";
import { useHidePhoneTabBar } from "../../../../../../layouts/app-shell/phone-chrome/use-hide-phone-tab-bar.js";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { handleMentionKeyDown } from "../../../../../../notes/editor/handle-mention-key-down.js";
import { useKeyboardInset } from "../../../../../../notes/editor/use-keyboard-inset.js";
import { useMentionPicker } from "../../../../../../notes/editor/use-mention-picker.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { useNoteMentionables } from "../../../../../../notes/editor/use-note-mentionables.js";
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
import { MentionPicker } from "../mention-picker/mention-picker.js";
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
  rawEditorFrameStyle,
} from "./styles.js";
import { TOOLBAR_HEIGHT } from "./constants.js";
import { TAB_BAR_DOCKED_CLEARANCE } from "../../../../../../constants.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  owner,
  folder,
  noteId,
  familyId,
  draft,
  initialMode,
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
  const formatting = useNoteFormatting(draft.content, onSetContent, initialMode);
  const toolbarVisible = readOnly === false;
  const canManage = canShareNote(note.access, isFamily) && note.deletedAt === null;
  const [shareOpen, setShareOpen] = useState(false);
  const shareFamilyId = familyId ?? undefined;
  const sharing = useNoteShares(note.id, shareFamilyId, canManage, () => setShareOpen(false));
  const shareButton = canManage ? <ShareButton onClick={() => setShareOpen(true)} /> : null;
  const linksMode = readOnly === false ? "edit" : "view";
  const links = useNoteLinkItems(noteId, familyId, linksMode);
  const isNarrow = useIsNarrow();
  const linkCount = links.status === "ready" ? links.items.length : 0;
  const keyboardInset = useKeyboardInset(phone && toolbarVisible);
  const keyboardOpen = keyboardInset > 0;
  useHidePhoneTabBar(keyboardOpen);
  const visibleSaveStatus = readOnly ? null : saveStatus;
  const dockedBottom = keyboardOpen ? `${keyboardInset}px` : TAB_BAR_DOCKED_CLEARANCE;
  const editorBottomClearance = `calc(${TOOLBAR_HEIGHT} + ${dockedBottom})`;
  const mentionables = useNoteMentionables(note.id, shareFamilyId);
  const mentionNames = mentionables.people.map((person) => person.displayName);
  const mention = useMentionPicker({
    enabled: readOnly === false && formatting.mode === "raw",
    content: draft.content,
    mentionables,
    textareaRef: formatting.textareaRef,
    commitTextResult: formatting.commitTextResult,
  });
  const handleRawEditorChange = (content: string) => {
    onSetContent(content);
    mention.syncWithText(content);
  };
  const handleRawEditorBlur = () => {
    mention.close();
    handleRawBlur(formatting.rememberSelection, onFlush);
  };
  const handleRawEditorSelect = () => {
    formatting.rememberSelection();
    mention.syncWithText(formatting.textareaRef.current?.value ?? draft.content);
  };
  const handleRawEditorKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!handleMentionKeyDown(event, mention.controls)) {
      handleRawKeyDown(event, { readOnly, insertLink: formatting.insertLink });
    }
  };
  const phoneTrailing =
    shareButton === null && readOnly ? null : (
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
    );
  return (
    <div
      style={
        phone
          ? mobileNoteEditorBodyStyle(toolbarVisible ? editorBottomClearance : "0")
          : noteEditorBodyStyle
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
            trailing={phoneTrailing}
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
            mentionNames={mentionNames}
          />
        ) : (
          <div style={rawEditorFrameStyle}>
            <RawEditor
              content={draft.content}
              readOnly={readOnly}
              textareaRef={formatting.textareaRef}
              combobox={mention.combobox}
              onChange={handleRawEditorChange}
              onBlur={handleRawEditorBlur}
              onSelect={handleRawEditorSelect}
              onKeyDown={handleRawEditorKeyDown}
            />
            <MentionPicker
              view={mention.view}
              listId={mention.combobox.listId}
              labelId={mention.labelId}
              activeIndex={mention.activeIndex}
              placement={phone ? "phone" : "desktop"}
              bottomOffset={editorBottomClearance}
              onPick={mention.pick}
            />
          </div>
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
          dockedBottom={dockedBottom}
        />
      ) : null}
      {linksMode === "edit" ? (
        <NoteLinksSection
          mode="edit"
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
          linkAction={{
            noteId,
            familyId,
            linkedFileIds: links.linkedFileIds,
            linkedEventIds: links.linkedEventIds,
            onLinked: links.reload,
          }}
        />
      ) : (
        <NoteLinksSection
          mode="view"
          status={links.status}
          items={links.items}
          variant={isNarrow ? "compact" : "full"}
          retry={links.retry}
        />
      )}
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
