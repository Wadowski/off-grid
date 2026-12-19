// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ErrorSqlStateView } from "../../types.js";

const ROW_SECURITY_REFUSED_SQLSTATE = "42501";

export const isShareInsertRefused = (error: unknown): boolean => {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const view = error as ErrorSqlStateView;
  return [
    view.code,
    view.meta?.code,
    view.meta?.driverAdapterError?.cause?.originalCode,
    view.cause?.code,
    view.cause?.originalCode,
  ].includes(ROW_SECURITY_REFUSED_SQLSTATE);
};
