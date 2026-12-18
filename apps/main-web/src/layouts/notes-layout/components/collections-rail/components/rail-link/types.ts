// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RailLinkProps as SharedRailLinkProps } from "@offgrid/ui";

export type RailLinkProps = Omit<SharedRailLinkProps, "renderLink"> & { readonly to: string };
