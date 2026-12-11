// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { compose } from "./stack.js";

export const readWebContainerLog = async (): Promise<string[]> => {
  const project = process.env.E2E_COMPOSE_PROJECT;
  if (!project) {
    throw new Error("E2E_COMPOSE_PROJECT is not set, so the web container log cannot be read.");
  }
  const output = await compose(project, ["logs", "--no-color", "--no-log-prefix", "web"]);
  return output.split("\n").filter((line) => line.trim() !== "");
};
