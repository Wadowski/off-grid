// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { OptionList } from "../option-list/option-list.js";
import { Text } from "../text/text.js";
import { VisuallyHidden } from "../visually-hidden/visually-hidden.js";
import { SuggestionFooter } from "./components/suggestion-footer/suggestion-footer.js";
import { SuggestionLoading } from "./components/suggestion-loading/suggestion-loading.js";
import { suggestionHeadingStyle, suggestionPickerStyle } from "./styles.js";
import { toSuggestionOptions } from "./to-suggestion-options.js";
import type { SuggestionPickerProps } from "./types.js";

export const SuggestionPicker = ({
  labels,
  testIds,
  view,
  listboxId,
  labelId,
  activeIndex,
  placement,
  scrollMarginBottom,
  action,
  onPick,
}: SuggestionPickerProps) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [view.kind]);

  return (
    <>
      <VisuallyHidden>
        <span aria-live="polite">
          {view.kind === "list" ? (
            <Text
              variant="caption"
              textId={labels.resultCount}
              values={{ count: view.items.length }}
            />
          ) : null}
        </span>
      </VisuallyHidden>
      {view.kind === "closed" ? null : (
        <div
          ref={panelRef}
          style={suggestionPickerStyle(placement, scrollMarginBottom)}
          data-testid={testIds.picker}
        >
          <Text
            variant="caption"
            element="span"
            id={labelId}
            style={suggestionHeadingStyle}
            textId={view.kind === "loading" ? labels.loading : labels.heading}
          />
          {view.kind === "loading" ? (
            <SuggestionLoading />
          ) : (
            <>
              <OptionList
                id={listboxId}
                labelledBy={labelId}
                items={toSuggestionOptions({
                  items: view.items,
                  useCountTextId: labels.useCount,
                })}
                highlightedIndex={activeIndex}
                density={placement === "phone" ? "comfortable" : "compact"}
                onSelect={onPick}
                testId={testIds.list}
              />
              {action}
              {placement === "desktop" ? (
                <SuggestionFooter hints={labels.hints} noteTextId={labels.footerNote} />
              ) : null}
            </>
          )}
        </div>
      )}
    </>
  );
};
