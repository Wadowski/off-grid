// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { OwnerTags } from "../../../../../../notes/types.js";

export type TagCloudProps = {
  readonly owner: string;
  readonly folder: string;
  readonly tags: OwnerTags["tags"];
  readonly status: OwnerTags["status"];
  readonly activeTags: readonly string[];
  readonly onRetry: () => void;
};
