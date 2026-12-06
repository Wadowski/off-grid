// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive, LinkableEvent } from "../../types.js";

export type LinkFilePickerProps = {
  readonly eventId: LinkableEvent["id"];
  readonly eventFamilyId: Drive["familyId"];
  readonly linkedFileIds: ReadonlySet<string>;
  readonly onLinked: () => void;
  readonly onClose: () => void;
};
