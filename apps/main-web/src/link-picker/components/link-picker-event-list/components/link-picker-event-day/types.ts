// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEvent, LinkableEventDay } from "../../../../../files/types.js";

export type LinkPickerEventDayProps = {
  readonly day: LinkableEventDay;
  readonly timeZone: string;
  readonly disabled: boolean;
  readonly onChoose: (eventId: LinkableEvent["id"], title: string) => void;
};
