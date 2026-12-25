// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";
import type { ScenarioWorld } from "../fixtures.js";

export const openedPages = new WeakMap<ScenarioWorld, Map<string, Page>>();
