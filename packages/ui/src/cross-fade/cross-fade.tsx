// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { useSkeletonPresence } from "./use-skeleton-presence.js";
import type { CrossFadeProps } from "./types.js";

// In fill mode the wrapper takes the space its parent gives it and passes that height on to the
// content, so a flex child inside the content can fill the viewport and scroll on its own.
const fillWrapperStyle: CSSProperties = {
  flex: 1,
  minHeight: 0,
  gridTemplateRows: "minmax(0, 1fr)",
};

const fillContentStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  minHeight: 0,
};

export const CrossFade = ({ isLoading, skeleton, fill = false, children }: CrossFadeProps) => {
  const { skeletonRef, isSkeletonMounted, showSkeleton } = useSkeletonPresence(isLoading);

  return (
    <div className="og-cross-fade" style={fill ? fillWrapperStyle : undefined}>
      {isSkeletonMounted ? (
        <div
          ref={skeletonRef}
          data-state={showSkeleton ? "present" : "leaving"}
          inert={showSkeleton ? undefined : true}
          aria-hidden={showSkeleton ? undefined : true}
        >
          {skeleton}
        </div>
      ) : null}
      {isLoading ? null : (
        <div
          data-state={isSkeletonMounted ? "entering" : "present"}
          style={fill ? fillContentStyle : undefined}
        >
          {children}
        </div>
      )}
    </div>
  );
};
