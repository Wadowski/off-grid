// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "./css-var.js";
import type {
  EntityLinkTone,
  EntityLinkType,
  EntityLinkTypeTextId,
  EntityLinkVariant,
} from "./entity-link-row/types.js";
import type { EntityLinkGroupTextId } from "./entity-link-list/types.js";
import type { FileKind } from "./files/types.js";
import type {
  FileTableColumn,
  FileTableLabelTextId,
  FileTableVariant,
} from "./file-table/types.js";
import type { FileTypeIconSize } from "./file-type-icon/types.js";
import type { SkeletonVariant, SkeletonVariantDefaults } from "./skeleton/types.js";
import type { TextVariant } from "./text/types.js";

export const TEXT_VARIANT_ELEMENTS: Record<TextVariant, "h1" | "h2" | "p" | "span"> = {
  brand: "p",
  heading: "h1",
  subheading: "h2",
  body: "p",
  label: "span",
  action: "span",
  status: "p",
  link: "span",
  error: "p",
  caption: "span",
};

export const SKELETON_VARIANT_DEFAULTS: Record<SkeletonVariant, SkeletonVariantDefaults> = {
  line: { width: "100%", height: cssVar("space-3"), radius: cssVar("radius-sm") },
  block: { width: "100%", height: "4rem", radius: cssVar("radius-sm") },
  circle: { width: cssVar("space-5"), height: cssVar("space-5"), radius: cssVar("radius-full") },
  avatar: { width: cssVar("space-10"), height: cssVar("space-10"), radius: cssVar("radius-full") },
};

export const FILE_SIZE_UNITS = ["B", "KB", "MB", "GB"] as const;

export const FILE_SIZE_BASE = 1000;

export const MILLISECONDS_PER_DAY = 86_400_000;

export const FOLDER_MIME_TYPE = "inode/directory";

export const MIME_FAMILY_KINDS: Readonly<Record<string, FileKind>> = {
  "image/": "image",
  "audio/": "audio",
  "video/": "video",
};

export const MIME_TYPE_KINDS: Readonly<Record<string, FileKind>> = {
  "application/pdf": "pdf",
  "text/csv": "spreadsheet",
  "application/vnd.ms-excel": "spreadsheet",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "spreadsheet",
  "application/vnd.oasis.opendocument.spreadsheet": "spreadsheet",
  "text/plain": "document",
  "text/markdown": "document",
  "application/msword": "document",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "document",
  "application/vnd.oasis.opendocument.text": "document",
  "application/rtf": "document",
  "application/zip": "archive",
  "application/gzip": "archive",
  "application/x-tar": "archive",
  "application/x-7z-compressed": "archive",
  "application/vnd.rar": "archive",
  "application/x-rar-compressed": "archive",
  "application/x-bzip2": "archive",
};

export const FILE_KIND_GLYPHS: Readonly<Record<FileKind, string>> = {
  folder: "folder",
  image: "image",
  document: "description",
  spreadsheet: "table_chart",
  pdf: "picture_as_pdf",
  archive: "folder_zip",
  audio: "audio_file",
  video: "video_file",
  generic: "draft",
};

export const FILE_TYPE_ICON_SIZES: Readonly<
  Record<FileTypeIconSize, { readonly tile: string; readonly glyph: string }>
> = {
  sm: { tile: "1.5rem", glyph: "1rem" },
  md: { tile: "2.5rem", glyph: "1.5rem" },
  lg: { tile: "3.5rem", glyph: "2rem" },
};

export const FILE_TABLE_COLUMNS: readonly FileTableColumn[] = [
  { key: "name", textId: "files.table.name", align: "start", width: "auto" },
  { key: "modified", textId: "files.table.modified", align: "start", width: "1%" },
  { key: "size", textId: "files.table.size", align: "end", width: "7rem" },
  { key: "type", textId: "files.table.type", align: "start", width: "9rem" },
];

const FILE_TRASH_TABLE_COLUMNS: readonly FileTableColumn[] = [
  { key: "name", textId: "files.table.name", align: "start", width: "auto" },
  { key: "modified", textId: "files.table.deleted", align: "start", width: "7rem" },
  { key: "size", textId: "files.table.size", align: "end", width: "5rem" },
];

export const FILE_TABLE_COLUMNS_BY_VARIANT: Readonly<
  Record<FileTableVariant, readonly FileTableColumn[]>
> = {
  files: FILE_TABLE_COLUMNS,
  trash: FILE_TRASH_TABLE_COLUMNS,
};

export const FILE_TABLE_LABEL_TEXT_IDS: Readonly<Record<FileTableVariant, FileTableLabelTextId>> = {
  files: "files.list.label",
  trash: "files.trash.tableLabel",
};

export const FILE_TABLE_ACTIONS_WIDTH_BY_VARIANT: Readonly<Record<FileTableVariant, string>> = {
  files: "3rem",
  trash: "16rem",
};

export const FILE_ROW_HEIGHT = "3.5rem";

export const FILE_TABLE_HEADER_HEIGHT = "3.5rem";

export const FILE_CARD_MIN_WIDTH = "10rem";

export const FILE_CARD_MEDIA_MIN_HEIGHT = "7.5rem";

export const FILE_GRID_TEMPLATE_COLUMNS = `repeat(auto-fill, minmax(${FILE_CARD_MIN_WIDTH}, 1fr))`;

export const FLOATING_PANEL_Z_INDEX = 20;

export const PROGRESS_BAR_HEIGHT = "0.375rem";

export const TOAST_Z_INDEX = 60;

export const ENTITY_LINK_TILE_SIZE_BY_VARIANT: Readonly<
  Record<EntityLinkVariant, { readonly tile: string; readonly glyph: string }>
> = {
  compact: { tile: "1.5rem", glyph: "0.875rem" },
  full: { tile: "1.75rem", glyph: "1rem" },
};

export const ENTITY_LINK_ROW_PADDING_BY_VARIANT: Readonly<Record<EntityLinkVariant, string>> = {
  compact: cssVar("space-1"),
  full: cssVar("space-2"),
};

const tintOf = (token: string, percent: number): string =>
  `color-mix(in srgb, ${cssVar(token)} ${percent}%, transparent)`;

export const ENTITY_LINK_TONE_COLORS: Readonly<
  Record<EntityLinkTone, { readonly background: string; readonly color: string }>
> = {
  event: { background: tintOf("color-secondary", 10), color: cssVar("color-secondary") },
  folder: { background: tintOf("color-primary", 10), color: cssVar("color-primary") },
  file: { background: tintOf("color-primary", 10), color: cssVar("color-primary") },
  note: { background: tintOf("app-notes-to", 10), color: cssVar("app-notes-to") },
  list: { background: tintOf("app-smart-lists-to", 10), color: cssVar("app-smart-lists-to") },
};

export const ENTITY_LINK_GROUP_COLORS: Readonly<Record<EntityLinkType, string>> = {
  "calendar-event": cssVar("color-secondary"),
  file: cssVar("color-primary"),
  note: cssVar("app-notes-to"),
  list: cssVar("app-smart-lists-to"),
};

export const ENTITY_LINK_GROUP_ICONS: Readonly<Record<EntityLinkType, string>> = {
  "calendar-event": "event",
  file: "description",
  note: "sticky_note_2",
  list: "checklist",
};

export const ENTITY_LINK_TRAILING_ICON = "arrow_outward";

export const ENTITY_LINK_TRAILING_ICON_SIZE = "0.9375rem";

export const ENTITY_LINK_TONE_ICONS: Readonly<Record<EntityLinkTone, string>> = {
  event: "event",
  folder: "folder",
  file: "description",
  note: "sticky_note_2",
  list: "checklist",
};

export const ENTITY_LINK_TYPE_TEXT_IDS: Readonly<Record<EntityLinkTone, EntityLinkTypeTextId>> = {
  event: "entityLinks.type.calendar-event",
  folder: "entityLinks.type.folder",
  file: "entityLinks.type.file",
  note: "entityLinks.type.note",
  list: "entityLinks.type.list",
};

export const ENTITY_LINK_GROUP_TEXT_IDS: Readonly<Record<EntityLinkType, EntityLinkGroupTextId>> = {
  "calendar-event": "entityLinks.group.calendar-event",
  file: "entityLinks.group.file",
  note: "entityLinks.group.note",
  list: "entityLinks.group.list",
};

export const ENTITY_LINK_GROUP_ORDER: readonly EntityLinkType[] = [
  "calendar-event",
  "file",
  "note",
  "list",
];

export const EMPTY_STATE_DEFAULT_ICON_NAME = "inbox";

export const EMPTY_STATE_DEFAULT_ICON_SIZE = "24px";

export const EMPTY_STATE_DEFAULT_ICON_TILE_SIZE = "3rem";

export const EMPTY_STATE_DEFAULT_PADDING = cssVar("space-6");

export const MAX_BAR_HEIGHT_REM = { default: 7.5, compact: 6 } as const;
