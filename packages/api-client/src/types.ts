// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { StreamSignal } from "@offgrid/contracts";
import type { components, operations, paths } from "./generated/schema.js";

export type Notification = components["schemas"]["NotificationList"]["notifications"][number];

export type SseFrame = {
  readonly event: string | undefined;
  readonly id: string | undefined;
  readonly data: string | undefined;
  readonly comments: readonly string[];
};

export type SseParseResult = {
  readonly frames: readonly SseFrame[];
  readonly pending: string;
};

export type LineEnd = {
  readonly end: number;
  readonly next: number;
};

export type NotificationStreamHandlers = {
  readonly onNotification: (notification: Notification) => void;
  readonly onSignal?: (signal: StreamSignal) => void;
  readonly onReset: () => void;
  readonly onError: (error: Error) => void;
};

export type SubscribeNotificationsOptions = NotificationStreamHandlers & {
  readonly baseUrl: string;
  readonly fetch?: typeof fetch;
  readonly signal: AbortSignal;
  readonly random?: () => number;
};

export type StreamOutcome = "ended" | "unauthorized" | "aborted";

export type ByteBody = Uint8Array<ArrayBuffer> | Blob;

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type UploadProgressHandler = (loaded: number, total: number) => void;

export type UploadOptions = {
  readonly onProgress?: UploadProgressHandler;
  readonly signal?: AbortSignal;
};

export type UploadInit = UploadOptions & {
  readonly method: "POST";
  readonly headers: Readonly<Record<string, string>>;
  readonly body: Blob;
};

export type UploadTransport = (url: string, init: UploadInit) => Promise<Response>;

export type UploadFileInput = UploadOptions & {
  readonly file: File;
  readonly parentId?: string;
};

export type ApiClientOptions = {
  baseUrl: string;
  fetch?: typeof fetch;
  sendUpload?: UploadTransport;
};

export type UploadFileVersionInput = UploadOptions & {
  readonly file: File;
};

export type ApiClient = {
  readonly baseUrl: string;
  readonly request: (
    method: HttpMethod,
    path: string,
    body?: unknown,
    headers?: Readonly<Record<string, string>>,
    signal?: AbortSignal,
  ) => Promise<unknown>;
  readonly requestBytes: (
    method: HttpMethod,
    path: string,
    body: ByteBody,
    headers?: Readonly<Record<string, string>>,
    contentType?: string | null,
  ) => Promise<unknown>;
  readonly uploadBytes: (
    path: string,
    body: Blob,
    headers: Readonly<Record<string, string>>,
    options: UploadOptions,
  ) => Promise<unknown>;
};

export type FileListOptions = NonNullable<
  paths["/drives/{id}/children"]["get"]["parameters"]["query"]
>;

export type CalendarEventSearchOptions = NonNullable<
  paths["/calendar/events"]["get"]["parameters"]["query"]
>;

export type FileSearchOptions = Omit<
  NonNullable<paths["/files/search"]["get"]["parameters"]["query"]>,
  "includeFolders"
> & { includeFolders?: boolean };

export type TrashListOptions = NonNullable<
  paths["/drives/{id}/trash"]["get"]["parameters"]["query"]
>;

export type FileContentOptions = {
  readonly disposition: "attachment" | "inline";
  readonly versionId?: string;
};

export type NotificationListOptions = NonNullable<
  paths["/me/notifications"]["get"]["parameters"]["query"]
>;

export type SignInInput = {
  readonly email: string;
  readonly password: string;
  readonly rememberMe?: boolean;
  readonly deviceLabel?: string;
};

export type RegisterInput = {
  readonly displayName: string;
  readonly email: string;
  readonly password: string;
};

export type UpdateProfileInput = {
  readonly displayName: string;
};

export type ChangePasswordInput = {
  readonly currentPassword: string;
  readonly newPassword: string;
};

export type PasswordConfirmationInput = {
  readonly password: string;
};

export type StreamAttempt = {
  readonly outcome: StreamOutcome;
  readonly lastId: string | undefined;
  readonly receivedFrame: boolean;
  readonly error: Error | undefined;
};

export type NoteListOptions = NonNullable<paths["/notes"]["get"]["parameters"]["query"]>;

export type NoteFolderListOptions = NonNullable<
  paths["/note-folders"]["get"]["parameters"]["query"]
>;
export type NoteTrashListOptions = NonNullable<operations["listNoteTrash"]["parameters"]["query"]>;

export type NoteTagListOptions = NonNullable<operations["listNoteTags"]["parameters"]["query"]>;

export type NoteShareTargetListOptions = NonNullable<
  operations["listNoteShareTargets"]["parameters"]["query"]
>;
