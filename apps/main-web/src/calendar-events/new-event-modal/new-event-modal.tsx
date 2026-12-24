// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, MaterialIcon, Select, Text, VisuallyHidden } from "@offgrid/ui";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { DiscardChangesDialog } from "../../forms/discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../../forms/discard-changes-dialog/use-discard-guard.js";
import { hasUnsavedEventChanges } from "./has-unsaved-event-changes.js";
import { calendarAccentColor, calendarTintBackground } from "../../calendars/calendar-accents.js";
import { toWritableCalendars } from "../../calendars/to-writable-calendars.js";
import { useIsNarrow } from "../../media/use-is-narrow.js";
import { webCalendarClient } from "../../api/web-api-client.js";
import { useSession } from "../../session/use-session.js";
import { createCalendarEvent } from "../create-calendar-event.js";
import { FORM_ID } from "../constants.js";
import { newEventDialogStyle } from "../dialog-styles.js";
import { notifyEventsChanged } from "../notify-events-changed.js";
import { defaultEventForm, toCreateEventRequest, withField } from "../event-form.js";
import { toUpdateEventRequest } from "../to-update-event-request.js";
import { EventLinksSection } from "../event-links/components/event-links-section/event-links-section.js";
import { linkPendingItems } from "../event-links/link-pending-items.js";
import { useEventLinkItems } from "../event-links/use-event-link-items.js";
import { pendingLinkedIds } from "../event-links/pending-linked-ids.js";
import { toPendingLinkItems } from "../event-links/to-pending-link-items.js";
import type { LinkPickerPick } from "../../link-picker/types.js";
import type { EventFormErrors, EventFormValues, GuestChanges } from "../types.js";
import { guestChanges } from "../guests/guest-changes.js";
import { GuestField } from "../guests/guest-field/guest-field.js";
import { syncEventGuests } from "../guests/sync-event-guests.js";
import { toggleGuest } from "../guests/toggle-guest.js";
import { useEventGuests } from "../guests/use-event-guests.js";
import { useGuestCandidates } from "../guests/use-guest-candidates.js";
import { NewEventFields } from "./components/new-event-fields/new-event-fields.js";
import { NewEventFooter } from "./components/new-event-footer/new-event-footer.js";
import { NewEventHeader } from "./components/new-event-header/new-event-header.js";
import {
  newEventBodyStyleFor,
  newEventErrorStyle,
  newEventHeadingStyle,
  newEventShellStyleFor,
} from "./styles.js";
import type { EditingEvent, FormAlertTextId, NewEventModalProps } from "./types.js";

const alertTextIdFor = (
  errors: EventFormErrors,
  saveFailed: boolean,
  guestsFailed: boolean,
  linksFailed: boolean,
): FormAlertTextId | undefined => {
  if (saveFailed) {
    return "calendar.eventModal.saveFailed";
  }
  if (guestsFailed) {
    return "calendar.guests.partialFailure";
  }
  if (linksFailed) {
    return "calendar.eventModal.linksFailed";
  }
  if (errors.form === "incomplete") {
    return "calendar.eventModal.incomplete";
  }
  if (errors.form === "invalid" || errors.end === "invalid") {
    return "calendar.eventModal.invalid";
  }
  return undefined;
};

export const NewEventModal = ({
  calendars,
  timeZone,
  onClose,
  onSaved,
  editing,
  initialTitle,
  initialCalendarId,
  afterCreate,
  createEvent = createCalendarEvent,
}: NewEventModalProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const narrow = useIsNarrow();
  const session = useSession();
  const editedCalendarId = editing?.initialValues.calendarId;
  const writableCalendars = toWritableCalendars(calendars);
  const offeredCalendars = calendars.filter(
    (calendar) => calendar.id === editedCalendarId || writableCalendars.includes(calendar),
  );
  const defaultCalendarId =
    offeredCalendars.find((calendar) => calendar.id === initialCalendarId)?.id ??
    offeredCalendars[0]?.id ??
    "";
  const [initialValues] = useState<EventFormValues>(
    () =>
      editing?.initialValues ??
      withField(
        defaultEventForm({ now: new Date(), calendarId: defaultCalendarId, timeZone }),
        "title",
        initialTitle ?? "",
      ),
  );
  const [values, setValues] = useState<EventFormValues>(initialValues);
  const [errors, setErrors] = useState<EventFormErrors>({});
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [savedEventId, setSavedEventId] = useState<string | undefined>(undefined);
  const [linkFailed, setLinkFailed] = useState(false);
  const linksCreatedEvent = editing === undefined && afterCreate !== undefined;
  const [pendingGuests, setPendingGuests] = useState<GuestChanges | undefined>(undefined);
  const [guestsFailed, setGuestsFailed] = useState(false);
  const [guestsSeeded, setGuestsSeeded] = useState(false);
  const [pendingLinks, setPendingLinks] = useState<readonly LinkPickerPick[]>([]);
  const [linksFailed, setLinksFailed] = useState(false);
  const [baselineGuestIds, setBaselineGuestIds] = useState<readonly string[]>([]);
  const existingGuests = useEventGuests(editing?.eventId);
  const selfUserId = session.status === "signedIn" ? session.user.id : "";
  const candidates = useGuestCandidates();
  const [remindersValid, setRemindersValid] = useState(true);
  const [reminderSubmitAttempt, setReminderSubmitAttempt] = useState(0);

  const calendarId = values.calendarId !== "" ? values.calendarId : defaultCalendarId;
  const selectedCalendar = calendars.find((calendar) => calendar.id === calendarId);
  const guestsAllowed = selectedCalendar?.familyId === null;
  const guestsLoaded = editing === undefined || existingGuests.status === "ready";
  const isEditing = editing !== undefined;
  const eventCalendar = isEditing
    ? calendars.find((calendar) => calendar.id === editing.initialValues.calendarId)
    : selectedCalendar;
  const linkFamilyId = eventCalendar?.familyId ?? null;
  const savedLinks = useEventLinkItems(editing?.eventId, linkFamilyId ?? undefined, "edit");

  useEffect(() => {
    if (editing === undefined || guestsSeeded || existingGuests.status !== "ready") {
      return;
    }
    const guestIds = existingGuests.guests.map((guest) => guest.userId);
    setBaselineGuestIds(guestIds);
    setValues((current) => withField(current, "guestUserIds", guestIds));
    setGuestsSeeded(true);
  }, [editing, guestsSeeded, existingGuests.status, existingGuests.guests]);

  const update = <K extends keyof EventFormValues>(field: K, value: EventFormValues[K]) =>
    setValues((current) => withField(current, field, value));

  const chooseCalendar = (nextCalendarId: string) => {
    const nextCalendar = calendars.find((calendar) => calendar.id === nextCalendarId);
    setValues((current) =>
      nextCalendar?.familyId === null
        ? withField(current, "calendarId", nextCalendarId)
        : { ...withField(current, "calendarId", nextCalendarId), guestUserIds: [] },
    );
  };

  const changeReminders = (offsets: readonly number[], valid: boolean) => {
    update("reminderOffsetsMinutes", offsets);
    setRemindersValid(valid);
  };

  const blockOnInvalidReminders = (): boolean => {
    if (remindersValid) {
      return false;
    }
    setReminderSubmitAttempt((attempt) => attempt + 1);
    return true;
  };

  const dismiss = () => dialogRef.current?.close();
  const { confirmOpen, requestClose, keepEditing, discard } = useDiscardGuard({
    dirty: hasUnsavedEventChanges(values, initialValues, baselineGuestIds, pendingLinks.length),
    close: dismiss,
  });

  const addPendingLink = (pick: LinkPickerPick) =>
    setPendingLinks((current) =>
      current.some((item) => item.targetType === pick.targetType && item.targetId === pick.targetId)
        ? current
        : [...current, pick],
    );

  const removePendingLink = (pick: LinkPickerPick) =>
    setPendingLinks((current) =>
      current.filter(
        (item) => item.targetType !== pick.targetType || item.targetId !== pick.targetId,
      ),
    );

  const finishSave = async (eventId: string) => {
    if (pendingLinks.length > 0) {
      const failed = await linkPendingItems(eventId, pendingLinks);
      if (failed.length > 0) {
        setPendingLinks(failed);
        setSaving(false);
        setLinksFailed(true);
        return;
      }
      setPendingLinks([]);
    }
    if (!linksCreatedEvent) {
      setSaving(false);
      onSaved();
      return;
    }
    await linkSavedEvent(eventId);
  };

  const linkSavedEvent = async (eventId: string) => {
    if (afterCreate === undefined) {
      return;
    }
    setSaving(true);
    setLinkFailed(false);
    try {
      await afterCreate.run(eventId);
    } catch {
      setSaving(false);
      setLinkFailed(true);
      return;
    }
    setSaving(false);
    onSaved();
  };

  const retryLink = async () => {
    if (savedEventId !== undefined) {
      await linkSavedEvent(savedEventId);
    }
  };

  const applyGuestChanges = async (eventId: string, changes: GuestChanges) => {
    const failed = await syncEventGuests(eventId, changes);
    if (failed.toInvite.length === 0 && failed.toRemove.length === 0) {
      setPendingGuests(undefined);
      notifyEventsChanged();
      await finishSave(eventId);
      return;
    }
    setPendingGuests(failed);
    setSaving(false);
    setGuestsFailed(true);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) {
      return;
    }
    if (savedEventId !== undefined && pendingGuests !== undefined) {
      setSaving(true);
      setGuestsFailed(false);
      await applyGuestChanges(savedEventId, pendingGuests);
      return;
    }
    if (savedEventId !== undefined && linksFailed) {
      setSaving(true);
      setLinksFailed(false);
      await finishSave(savedEventId);
      return;
    }
    if (linkFailed) {
      await retryLink();
      return;
    }
    const current = withField(values, "calendarId", calendarId);
    if (editing !== undefined) {
      await saveChanges(editing, current);
      return;
    }
    await createWithGuests(current);
  };

  const createWithGuests = async (current: EventFormValues) => {
    const result = toCreateEventRequest(current, timeZone);
    if (!result.ok) {
      setErrors(result.errors);
      setSaveFailed(false);
      return;
    }
    if (blockOnInvalidReminders()) {
      return;
    }
    setErrors({});
    setSaveFailed(false);
    setSaving(true);
    let created: { readonly id: string };
    try {
      created = await createEvent(calendarId, result.request);
    } catch {
      setSaving(false);
      setSaveFailed(true);
      return;
    }
    setSavedEventId(created.id);
    await applyGuestChanges(
      created.id,
      guestChanges([], guestsAllowed ? current.guestUserIds : []),
    );
  };

  const saveChanges = async (target: EditingEvent, current: EventFormValues) => {
    const result = toUpdateEventRequest(target.initialValues, current, timeZone);
    if (!result.ok) {
      setErrors(result.errors);
      setSaveFailed(false);
      return;
    }
    if (blockOnInvalidReminders()) {
      return;
    }
    setErrors({});
    setSaveFailed(false);
    setSaving(true);
    try {
      if (result.request !== undefined) {
        await webCalendarClient.updateCalendarEvent(target.eventId, result.request);
      }
    } catch {
      setSaving(false);
      setSaveFailed(true);
      return;
    }
    setSavedEventId(target.eventId);
    await applyGuestChanges(
      target.eventId,
      guestChanges(baselineGuestIds, guestsAllowed ? current.guestUserIds : baselineGuestIds),
    );
  };

  const createButton = (
    <Button
      type="submit"
      form={FORM_ID}
      variant="primary"
      disabled={calendarId === "" || !guestsLoaded}
      state={saving ? "loading" : "idle"}
    >
      {!narrow && <MaterialIcon name="done" size="17px" color="currentColor" />}
      <Text
        variant="action"
        textId={
          saving
            ? "calendar.eventModal.saving"
            : editing !== undefined
              ? "calendar.eventModal.save"
              : narrow
                ? "calendar.eventModal.add"
                : "calendar.eventModal.create"
        }
      />
    </Button>
  );

  const primaryButton =
    linkFailed && afterCreate !== undefined ? (
      <Button
        type="button"
        variant="ghost"
        data-testid="new-event-retry-link"
        state={saving ? "loading" : "idle"}
        onClick={() => void retryLink()}
      >
        <Text variant="action" textId={afterCreate.retryTextId} />
      </Button>
    ) : (
      createButton
    );

  const cancelButton = (
    <Button type="button" variant="ghost" onClick={dismiss}>
      <Text variant="action" textId="calendar.actions.cancel" />
    </Button>
  );

  const closeButton = (
    <Button type="button" variant="ghost" size="small" onClick={dismiss}>
      <MaterialIcon name="close" size="17px" color="currentColor" />
      <VisuallyHidden>
        <Text variant="action" textId="calendar.actions.close" />
      </VisuallyHidden>
    </Button>
  );

  const selectedAccent =
    selectedCalendar === undefined ? undefined : calendarAccentColor(selectedCalendar.color);

  const calendarPicker = narrow ? (
    <Select
      variant="field"
      labelTextId="calendar.event.calendar"
      value={calendarId}
      onChange={(event) => chooseCalendar(event.target.value)}
      options={offeredCalendars.map((calendar) => ({ value: calendar.id, label: calendar.name }))}
      swatch={selectedAccent?.background}
      tint={
        selectedAccent === undefined ? undefined : calendarTintBackground(selectedAccent.background)
      }
    />
  ) : (
    <Select
      labelTextId="calendar.event.calendar"
      value={calendarId}
      onChange={(event) => chooseCalendar(event.target.value)}
      options={offeredCalendars.map((calendar) => ({ value: calendar.id, label: calendar.name }))}
      accent={selectedAccent}
    />
  );

  const heading = (
    <div id="new-event-heading" style={newEventHeadingStyle}>
      <Text
        variant="subheading"
        textId={
          editing === undefined ? "calendar.eventModal.heading" : "calendar.eventModal.editHeading"
        }
      />
    </div>
  );

  const alertTextId = alertTextIdFor(errors, saveFailed, guestsFailed, linksFailed);

  const linksSection = (
    <EventLinksSection
      status={isEditing ? savedLinks.status : "ready"}
      items={isEditing ? savedLinks.items : toPendingLinkItems(pendingLinks, removePendingLink)}
      variant="full"
      retry={savedLinks.retry}
      mode="edit"
      linkAction={{
        eventId: editing?.eventId ?? null,
        eventFamilyId: linkFamilyId,
        linkedEventIds: isEditing
          ? savedLinks.linkedEventIds
          : pendingLinkedIds(pendingLinks, "calendar-event"),
        linkedFileIds: isEditing
          ? savedLinks.linkedFileIds
          : pendingLinkedIds(pendingLinks, "file"),
        linkedNoteIds: isEditing
          ? savedLinks.linkedNoteIds
          : pendingLinkedIds(pendingLinks, "note"),
        onLinked: savedLinks.reload,
        onPick: isEditing ? undefined : addPendingLink,
      }}
      removeAction={
        !isEditing || savedLinks.removeTarget === null
          ? null
          : {
              target: savedLinks.removeTarget,
              familyId: linkFamilyId,
              onCancel: savedLinks.cancelRemove,
              onRemoved: () => {
                savedLinks.cancelRemove();
                savedLinks.reload();
              },
            }
      }
    />
  );

  const guestField = (
    <GuestField
      selectedIds={values.guestUserIds}
      candidatesState={{
        ...candidates,
        candidates: candidates.candidates.filter((candidate) => candidate.userId !== selfUserId),
      }}
      disabled={!guestsAllowed}
      onToggle={(userId) => setValues((current) => toggleGuest(current, userId))}
    />
  );

  return (
    <>
      <Dialog
        dialogRef={dialogRef}
        style={newEventDialogStyle(narrow)}
        placement="sheet"
        className="og-dialog-sheet-column"
        labelledBy="new-event-heading"
        onClose={onClose}
        onDismissRequest={requestClose}
        testId="new-event-modal"
      >
        <div style={newEventShellStyleFor(narrow)}>
          <NewEventHeader
            narrow={narrow}
            heading={heading}
            cancelButton={cancelButton}
            createButton={primaryButton}
            calendarPicker={calendarPicker}
            closeButton={closeButton}
          />

          <form
            id={FORM_ID}
            style={newEventBodyStyleFor(narrow)}
            onSubmit={(event) => void submit(event)}
            noValidate
          >
            <NewEventFields
              values={values}
              errors={errors}
              timeZone={timeZone}
              narrow={narrow}
              calendarPicker={calendarPicker}
              guestField={guestField}
              linksField={linksSection}
              saving={saving}
              reminderSubmitAttempt={reminderSubmitAttempt}
              update={update}
              onRemindersChange={changeReminders}
            />

            {alertTextId !== undefined && (
              <div role="alert" style={newEventErrorStyle}>
                <Text variant="error" textId={alertTextId} />
              </div>
            )}
            {linkFailed && afterCreate !== undefined && (
              <div role="alert" style={newEventErrorStyle}>
                <Text variant="error" textId={afterCreate.failedTextId} />
              </div>
            )}
          </form>

          {!narrow && <NewEventFooter cancelButton={cancelButton} createButton={primaryButton} />}
        </div>
      </Dialog>
      {confirmOpen && <DiscardChangesDialog onKeepEditing={keepEditing} onDiscard={discard} />}
    </>
  );
};
