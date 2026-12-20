// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { RailLinkProps } from "@offgrid/ui";

export type ListsRailLinkProps = Omit<RailLinkProps, "renderLink"> & { readonly view: string };
