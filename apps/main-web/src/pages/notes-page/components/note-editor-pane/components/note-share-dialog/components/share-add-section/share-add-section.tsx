// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, SegmentedControl, Text, TextField } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  NOTE_SHARE_DEFAULT_LEVEL,
  NOTE_SHARE_TARGET_QUERY_MAX_LENGTH,
} from "../../../../../../../../notes/shares/constants.js";
import type {
  NoteShareLevel,
  NoteShareTarget,
} from "../../../../../../../../notes/shares/types.js";
import { SHARE_LEVEL_OPTIONS } from "../../constants.js";
import { ShareTargetResults } from "./components/share-target-results/share-target-results.js";
import { shareAddControlsStyle, shareAddSectionStyle } from "./styles.js";
import type { ShareAddSectionProps } from "./types.js";

export const ShareAddSection = ({ search, sharing }: ShareAddSectionProps) => {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<NoteShareTarget | null>(null);
  const [level, setLevel] = useState<NoteShareLevel>(NOTE_SHARE_DEFAULT_LEVEL);
  const saving = sharing.pendingUserId !== null;

  const shareChosen = async (): Promise<void> => {
    if (chosen === null) {
      return;
    }
    const saved = await sharing.share(chosen.userId, level);
    if (saved) {
      setChosen(null);
    }
  };

  return (
    <section style={shareAddSectionStyle} aria-labelledby="share-add-heading">
      <h3 id="share-add-heading">
        <Text variant="label" textId="notes.share.addSection" />
      </h3>
      <TextField
        type="search"
        name="share-person-search"
        autoComplete="off"
        autoFocus
        maxLength={NOTE_SHARE_TARGET_QUERY_MAX_LENGTH}
        label={<Text variant="label" textId="notes.share.searchLabel" />}
        placeholder={t("notes.share.searchPlaceholder")}
        value={search.query}
        onChange={(event) => search.setQuery(event.target.value)}
      />
      <ShareTargetResults
        search={search}
        chosenUserId={chosen?.userId ?? null}
        onChoose={setChosen}
      />
      <div style={shareAddControlsStyle}>
        <SegmentedControl
          labelTextId="notes.share.levelLabel"
          options={SHARE_LEVEL_OPTIONS}
          value={level}
          onChange={setLevel}
          size="compact"
        />
        <Button
          type="button"
          variant="primary"
          disabled={chosen === null || saving}
          state={saving ? "loading" : "idle"}
          onClick={() => void shareChosen()}
        >
          <Text variant="action" textId={saving ? "notes.share.adding" : "notes.share.add"} />
        </Button>
      </div>
    </section>
  );
};
