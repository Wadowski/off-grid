// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import type { KeyboardEvent } from "react";
import { handleRawBlur } from "../../../../../../notes/editor/handle-raw-blur.js";
import { handleRawKeyDown } from "../../../../../../notes/editor/handle-raw-key-down.js";
import { handleMentionKeyDown } from "../../../../../../notes/editor/handle-mention-key-down.js";
import { useKeyboardInset } from "../../../../../../notes/editor/use-keyboard-inset.js";
import { useMentionPicker } from "../../../../../../notes/editor/use-mention-picker.js";
import { useNoteFormatting } from "../../../../../../notes/editor/use-note-formatting.js";
import { useNoteMentionables } from "../../../../../../notes/editor/use-note-mentionables.js";
import { ConflictNotice } from "../conflict-notice/conflict-notice.js";
import { EditorFooter } from "../editor-footer/editor-footer.js";
import { EditorHeader } from "../editor-header/editor-header.js";
import { FormattingToolbar } from "../formatting-toolbar/formatting-toolbar.js";
import { MarkdownPreview } from "../markdown-preview/markdown-preview.js";
import { MentionPicker } from "../mention-picker/mention-picker.js";
import { MobileEditorHeader } from "../mobile-editor-header/mobile-editor-header.js";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { NoteTitleField } from "../note-title-field/note-title-field.js";
import { RawEditor } from "../raw-editor/raw-editor.js";
import { SaveIndicator } from "../save-indicator/save-indicator.js";
import {
  mobileNoteEditorBodyStyle,
  mobileSaveRowStyle,
  mobileTopBarStyle,
  noteEditorBodyStyle,
  noteEditorStackStyle,
  rawEditorFrameStyle,
} from "./styles.js";
import { TOOLBAR_DOCKED_CLEARANCE } from "./constants.js";
import type { NoteEditorBodyProps } from "./types.js";

export const NoteEditorBody = ({
  note,
  draft,
  readOnly,
  saveStatus,
  breadcrumb,
  ownerLabel,
  isFamily,
  familyId,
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
  const keyboardInset = useKeyboardInset(phone && toolbarVisible);
  const visibleSaveStatus = readOnly ? null : saveStatus;
  const dockedBottom = `calc(${TOOLBAR_DOCKED_CLEARANCE} + ${keyboardInset}px)`;
  const mentionables = useNoteMentionables(note.id, familyId);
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
        />
      )}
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
              bottomOffset={dockedBottom}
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
          keyboardInset={keyboardInset}
        />
      ) : null}
      <EditorFooter tags={note.tags} createdAt={note.createdAt} />
    </div>
  );
};
