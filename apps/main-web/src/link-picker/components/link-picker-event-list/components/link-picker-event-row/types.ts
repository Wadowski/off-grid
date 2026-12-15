// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { LinkableEvent } from "../../../../../files/types.js";

export type LinkPickerEventRowProps = {
  readonly event: LinkableEvent;
  readonly linked: boolean;
  readonly timeZone: string;
  readonly disabled: boolean;
  readonly onChoose: (eventId: LinkableEvent["id"], title: string) => void;
};
