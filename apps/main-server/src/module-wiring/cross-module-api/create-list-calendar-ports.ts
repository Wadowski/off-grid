// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListCalendarPorts, ListCalendarPortsFactory } from "@offgrid/lists";
import { createEventPort } from "./create-event-port.js";
import { linkListPort } from "./link-list-port.js";
import { pausePort } from "./pause-port.js";
import { removeEventPort } from "./remove-event-port.js";

export const createListCalendarPorts: ListCalendarPortsFactory = (request) => {
  const ports: ListCalendarPorts = {
    createEvent: (calendarId, body) => createEventPort(request, calendarId, body),
    linkListToEvent: (listId, eventId) => linkListPort(request, listId, eventId),
    removeEvent: (eventId) => removeEventPort(request, eventId),
    pause: pausePort,
  };
  return ports;
};
