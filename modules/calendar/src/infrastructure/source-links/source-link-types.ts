// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export interface SourceLinkKey {
  readonly sourceType: string;
  readonly sourceId: string;
  readonly subKey: string;
  readonly userId: string;
}

export interface SourceLinkRecord extends SourceLinkKey {
  readonly eventId: string;
  readonly calendarId: string;
  readonly title: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly sourceVersion: number;
  readonly timeOverridden: boolean;
  readonly plannedDate: string | null;
}
