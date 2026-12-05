// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENTITY_LINK_TILE_SIZE_BY_VARIANT } from "../constants.js";
import { Skeleton } from "../skeleton/skeleton.js";
import { SkeletonGroup } from "../skeleton-group/skeleton-group.js";
import {
  entityLinkListSkeletonCardStyle,
  entityLinkListSkeletonRowStyle,
  entityLinkListSkeletonRowsStyle,
  entityLinkListSkeletonTextStyle,
} from "./styles.js";
import type { EntityLinkListSkeletonProps } from "./types.js";

export const EntityLinkListSkeleton = ({
  rows,
  variant,
  testId = "entity-link-list-skeleton",
}: EntityLinkListSkeletonProps) => {
  const tileSize = ENTITY_LINK_TILE_SIZE_BY_VARIANT[variant].tile;
  return (
    <SkeletonGroup testId={testId}>
      <div style={entityLinkListSkeletonCardStyle}>
        <Skeleton variant="line" width="30%" height="0.75rem" />
        <div style={entityLinkListSkeletonRowsStyle}>
          {Array.from({ length: rows }, (_, row) => (
            <div key={row} style={entityLinkListSkeletonRowStyle(variant)}>
              <Skeleton variant="block" width={tileSize} height={tileSize} />
              <div style={entityLinkListSkeletonTextStyle}>
                <Skeleton variant="line" width="60%" height="0.75rem" />
                <Skeleton variant="line" width="30%" height="0.625rem" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </SkeletonGroup>
  );
};
