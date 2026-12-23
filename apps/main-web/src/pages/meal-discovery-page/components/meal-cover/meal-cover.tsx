// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon } from "@offgrid/ui";
import { getSharedCoverUrl } from "../../../../files/files-api.js";
import { useImageUrl } from "../../../../files/use-image-url.js";
import { useIsVisible } from "../../../../media/use-is-visible.js";
import { mealCoverImageStyle, mealCoverStyle } from "./styles.js";
import { toCoverState } from "./to-cover-state.js";
import type { MealCoverProps } from "./types.js";

export const MealCover = ({ fileId }: MealCoverProps) => {
  const [ref, visible] = useIsVisible();
  const { state, reportFailure } = useImageUrl(visible ? fileId : null, getSharedCoverUrl);

  return (
    <div
      ref={ref}
      style={mealCoverStyle}
      data-testid="meal-cover"
      data-cover-state={toCoverState(fileId, state.status)}
    >
      {state.status === "ready" ? (
        <img
          src={state.src}
          alt=""
          style={mealCoverImageStyle}
          onError={reportFailure}
          data-testid="meal-cover-image"
        />
      ) : (
        <span data-testid="meal-cover-placeholder">
          <MaterialIcon name="restaurant" size="40px" color="currentColor" />
        </span>
      )}
    </div>
  );
};
