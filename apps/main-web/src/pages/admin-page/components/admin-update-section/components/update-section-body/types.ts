// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SystemUpdate } from "../../types.js";

export type UpdateSectionBodyProps = {
  readonly update: SystemUpdate;
  readonly unreachable: boolean;
  readonly reload: () => Promise<void>;
  readonly markRunning: () => void;
};
