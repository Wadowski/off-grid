// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createContext } from "react";
import type { ToastContextValue } from "./types.js";

export const ToastContext = createContext<ToastContextValue | undefined>(undefined);
