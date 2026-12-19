// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListCard, type ListCardProgress } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { NoteItemActions } from "../../../note-item-actions/note-item-actions.js";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { toNoteCardValues } from "../../../../../../notes/to-note-card-values.js";
import { NOTE_CARD_LABELS, NOTE_CARD_TEST_IDS } from "./constants.js";
import type { NoteCardProps } from "./types.js";

export const NoteCard = ({ item, label, to, owner, folder, selected }: NoteCardProps) => {
  const { t, i18n } = useTranslation();
  const values = toNoteCardValues(item);
  const progress: ListCardProgress | null =
    values.progress === null
      ? null
      : {
          done: values.progress.done,
          total: values.progress.total,
          label: t("notes.list.progress", {
            done: values.progress.done,
            total: values.progress.total,
          }),
        };
  const timeLabel = formatNoteTimestamp(
    values.updatedAt,
    new Date(),
    i18n.language,
    t("notes.list.yesterday"),
  );

  return (
    <ListCard
      labels={NOTE_CARD_LABELS}
      testIds={NOTE_CARD_TEST_IDS}
      to={to}
      selected={selected}
      label={label}
      timeLabel={timeLabel}
      title={item.title}
      untitled={values.untitled}
      excerpt={item.excerpt}
      pinned={values.pinned}
      progress={progress}
      tags={item.tags}
      shared={values.shared}
      actions={
        <NoteItemActions
          note={item}
          owner={owner}
          folder={folder}
          isOpen={selected}
          includeTodo={false}
          triggerTestId="note-card-actions-trigger"
        />
      }
      renderLink={(linkTo, linkProps) => <Link to={linkTo} {...linkProps} />}
    />
  );
};
