// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useSkeletonPresence } from "./use-skeleton-presence.js";
import type { CrossFadeProps } from "./types.js";

export const CrossFade = ({ isLoading, skeleton, children }: CrossFadeProps) => {
  const { skeletonRef, isSkeletonMounted } = useSkeletonPresence(isLoading);

  return (
    <div className="og-cross-fade">
      {isSkeletonMounted ? (
        <div
          ref={skeletonRef}
          data-state={isLoading ? "present" : "leaving"}
          inert={isLoading ? undefined : true}
          aria-hidden={isLoading ? undefined : true}
        >
          {skeleton}
        </div>
      ) : null}
      {isLoading ? null : (
        <div data-state={isSkeletonMounted ? "entering" : "present"}>{children}</div>
      )}
    </div>
  );
};
