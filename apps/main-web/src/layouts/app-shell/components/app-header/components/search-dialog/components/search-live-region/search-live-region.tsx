// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text, VisuallyHidden } from "@offgrid/ui";
import type { SearchLiveRegionProps } from "./types.js";

export const SearchLiveRegion = ({ announcement }: SearchLiveRegionProps) => (
  <VisuallyHidden>
    <div role="status" aria-live="polite" data-testid="search-live-region">
      {announcement === null ? null : announcement.textId === "shell.search.resultsFound" ? (
        <Text
          variant="caption"
          textId="shell.search.resultsFound"
          values={{ count: announcement.count }}
        />
      ) : (
        <Text variant="caption" textId={announcement.textId} />
      )}
    </div>
  </VisuallyHidden>
);
