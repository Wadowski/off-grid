// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MentionPicker } from "@offgrid/ui";
import { useEffect, useRef } from "react";
import { toMentionPickerViewModel } from "../../to-mention-picker-view-model.js";
import { LIST_MENTION_PICKER_LABELS, LIST_MENTION_PICKER_TEST_IDS } from "./constants.js";
import { listMentionPickerFrameStyle } from "./styles.js";
import type { ListMentionPickerProps } from "./types.js";

export const ListMentionPicker = ({ view, ...props }: ListMentionPickerProps) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const scrolls = props.placement === "phone" && view.kind !== "closed";

  useEffect(() => {
    if (scrolls) {
      frameRef.current?.scrollIntoView?.({ block: "nearest" });
    }
  }, [scrolls, view.kind]);

  return (
    <div ref={frameRef} style={listMentionPickerFrameStyle}>
      <MentionPicker
        labels={LIST_MENTION_PICKER_LABELS}
        testIds={LIST_MENTION_PICKER_TEST_IDS}
        view={toMentionPickerViewModel(view)}
        {...props}
      />
    </div>
  );
};
