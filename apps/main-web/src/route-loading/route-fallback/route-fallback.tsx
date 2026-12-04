// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { CardFallbackBody } from "./components/card-fallback-body/card-fallback-body.js";
import { PageFallbackBody } from "./components/page-fallback-body/page-fallback-body.js";
import type { RouteFallbackProps } from "./types.js";

export const RouteFallback = ({ variant }: RouteFallbackProps) => (
  <PageColumn>
    <SkeletonGroup testId="route-fallback">
      {variant === "card" ? <CardFallbackBody /> : <PageFallbackBody />}
    </SkeletonGroup>
  </PageColumn>
);
