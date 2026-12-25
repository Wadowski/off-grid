// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NewCalendarEventInput } from "@offgrid/contracts";
import type { ParseKeys } from "i18next";
import type { Calendar } from "../../calendars/types.js";
import type { EventFormValues } from "../types.js";

export type EditingEvent = {
  readonly eventId: string;
  readonly initialValues: EventFormValues;
  readonly isMealPlanEvent?: boolean;
};

export type AfterCreateStep = {
  readonly run: (eventId: string) => Promise<void>;
  readonly failedTextId: ParseKeys;
  readonly retryTextId: ParseKeys;
};

export type CreateEvent = (
  calendarId: string,
  request: NewCalendarEventInput,
) => Promise<{ readonly id: string }>;

export type NewEventModalProps = {
  readonly calendars: readonly Calendar[];
  readonly timeZone: string;
  readonly onClose: () => void;
  readonly onSaved: () => void;
  readonly editing?: EditingEvent;
  readonly initialTitle?: string;
  readonly initialCalendarId?: string;
  readonly afterCreate?: AfterCreateStep;
  readonly createEvent?: CreateEvent;
};

export type FormAlertTextId =
  | "calendar.eventModal.incomplete"
  | "calendar.eventModal.invalid"
  | "calendar.eventModal.saveFailed"
  | "calendar.eventModal.linksFailed"
  | "calendar.guests.partialFailure";
