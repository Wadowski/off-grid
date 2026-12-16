// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import { PERSONAL_OWNER } from "../../../../../../notes/constants.js";
import { toInitialEditorMode } from "../../../../../../notes/editor/to-initial-editor-mode.js";
import { useNoteEditor } from "../../../../../../notes/editor/use-note-editor.js";
import { toCopyTitle } from "../../../../../../notes/editor/to-copy-title.js";
import { toBreadcrumb } from "../../../../../../notes/editor/to-breadcrumb.js";
import { toMobileBackTarget } from "../../../../../../notes/editor/to-mobile-back-target.js";
import { openKeptCopy } from "../../../../../../notes/editor/open-kept-copy.js";
import { toNoteFamilyId } from "../../../../../../notes/links/to-note-family-id.js";
import { toOwnerLabel } from "../../../../../../notes/to-owner-label.js";
import type { NotesOutletContext } from "../../../../../../notes/types.js";
import { EditorError } from "../editor-error/editor-error.js";
import { EditorNotFound } from "../editor-not-found/editor-not-found.js";
import { EditorSkeleton } from "../editor-skeleton/editor-skeleton.js";
import { MobileEditorHeader } from "../mobile-editor-header/mobile-editor-header.js";
import { NoteEditorBody } from "../note-editor-body/note-editor-body.js";
import type { NoteEditorContentProps } from "./types.js";

export const NoteEditorContent = ({ noteId, owner, folder, phone }: NoteEditorContentProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { rail, families } = useOutletContext<NotesOutletContext>();
  const editor = useNoteEditor(noteId, owner);
  const initialMode = toInitialEditorMode(location.state);
  const note = editor.note;
  const folders = rail.owners[owner]?.folders ?? [];
  const backTarget = toMobileBackTarget(owner, folder, folders);
  const phoneBackBar = phone ? (
    <MobileEditorHeader backTo={backTarget.to} backLabel={backTarget.label} />
  ) : null;

  if (editor.loadStatus === "failed") {
    return (
      <>
        {phoneBackBar}
        <EditorError onRetry={editor.reload} />
      </>
    );
  }
  if (editor.loadStatus === "notFound") {
    return (
      <>
        {phoneBackBar}
        <EditorNotFound />
      </>
    );
  }
  if (note === null) {
    return (
      <>
        {phoneBackBar}
        <EditorSkeleton />
      </>
    );
  }

  const copyTitle = toCopyTitle(
    editor.draft.title,
    (title) => t("notes.editor.copyTitle", { title }),
    t("notes.editor.copyTitleUntitled"),
  );

  return (
    <NoteEditorBody
      note={note}
      owner={owner}
      folder={folder}
      noteId={noteId}
      familyId={toNoteFamilyId(owner)}
      draft={editor.draft}
      initialMode={initialMode}
      readOnly={editor.readOnly}
      saveStatus={editor.saveStatus}
      breadcrumb={toBreadcrumb(folder, folders)}
      ownerLabel={toOwnerLabel(owner, families)}
      isFamily={owner !== PERSONAL_OWNER}
      phone={phone}
      backTarget={backTarget}
      onSetTitle={editor.setTitle}
      onSetContent={editor.setContent}
      canToggleTodo={editor.canToggleTodo}
      onToggleTodo={editor.toggleTodo}
      onFlush={editor.flush}
      onReload={editor.reload}
      onKeepCopy={() =>
        void openKeptCopy(editor.keepMineAsCopy, copyTitle, { owner, folder }, navigate)
      }
    />
  );
};
