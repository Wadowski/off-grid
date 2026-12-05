// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEvent, LinkableEventDay } from "../../../../types.js";

export type LinkEventPickerDayProps = {
  readonly day: LinkableEventDay;
  readonly timeZone: string;
  readonly disabled: boolean;
  readonly onChoose: (eventId: LinkableEvent["id"]) => void;
};
