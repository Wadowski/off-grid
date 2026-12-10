// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const notesRoutes = {
  notes: "/notes",
  noteTrash: "/notes/trash",
  noteTags: "/notes/tags",
  sharedWithMe: "/notes/shared-with-me",
  noteShareTargets: "/notes/share-targets",
  noteMentionables: "/notes/:id/mentionables",
  note: "/notes/:id",
  noteTrashAction: "/notes/:id/trash",
  noteRestore: "/notes/:id/restore",
  notePin: "/notes/:id/pin",
  noteArchive: "/notes/:id/archive",
  noteMove: "/notes/:id/move",
  noteTodo: "/notes/:id/todos/:index",
  noteTodoFlag: "/notes/:id/todo",
  noteShares: "/notes/:id/shares",
  noteShare: "/notes/:id/shares/:sharedWithUserId",
  noteFolders: "/note-folders",
  noteFolder: "/note-folders/:id",
  noteFolderRestore: "/note-folders/:id/restore",
  noteFolderMove: "/note-folders/:id/move",
} as const;
