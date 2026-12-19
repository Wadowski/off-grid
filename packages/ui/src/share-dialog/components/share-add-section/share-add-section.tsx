// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../button/button.js";
import { SegmentedControl } from "../../../segmented-control/segmented-control.js";
import type { SegmentedControlOption } from "../../../segmented-control/types.js";
import { Text } from "../../../text/text.js";
import { TextField } from "../../../text-field/text-field.js";
import { SHARE_DEFAULT_LEVEL, SHARE_TARGET_QUERY_MAX_LENGTH } from "../../constants.js";
import type { ShareAddSectionProps, ShareLevel, ShareTarget } from "../../types.js";
import { ShareTargetResults } from "./components/share-target-results/share-target-results.js";
import { shareAddControlsStyle, shareAddSectionStyle } from "./styles.js";

export const ShareAddSection = ({ labels, search, sharing }: ShareAddSectionProps) => {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<ShareTarget | null>(null);
  const [level, setLevel] = useState<ShareLevel>(SHARE_DEFAULT_LEVEL);
  const saving = sharing.pendingUserId !== null;
  const levelOptions: readonly SegmentedControlOption<ShareLevel>[] = [
    { value: "view", labelTextId: labels.levelView },
    { value: "edit", labelTextId: labels.levelEdit },
  ];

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
        <Text variant="label" textId={labels.addSection} />
      </h3>
      <TextField
        type="search"
        name="share-person-search"
        autoComplete="off"
        autoFocus
        maxLength={SHARE_TARGET_QUERY_MAX_LENGTH}
        label={<Text variant="label" textId={labels.searchLabel} />}
        placeholder={t(labels.searchPlaceholder)}
        value={search.query}
        onChange={(event) => search.setQuery(event.target.value)}
      />
      <ShareTargetResults
        labels={labels}
        search={search}
        chosenUserId={chosen?.userId ?? null}
        onChoose={setChosen}
      />
      <div style={shareAddControlsStyle}>
        <SegmentedControl
          labelTextId={labels.levelLabel}
          options={levelOptions}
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
          <Text variant="action" textId={saving ? labels.adding : labels.add} />
        </Button>
      </div>
    </section>
  );
};
