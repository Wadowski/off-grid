// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import { compose } from "./stack.js";

const ARTIFACTS_DIR = fileURLToPath(new URL("../artifacts", import.meta.url));
const LOG_SERVICES = ["server", "db"] as const;

export default class FailureArtifactsReporter implements Reporter {
  private logsWritten = false;

  async onTestEnd(_test: TestCase, result: TestResult): Promise<void> {
    if (this.logsWritten || !isFailure(result)) {
      return;
    }
    this.logsWritten = true;
    await writeServiceLogs();
  }
}

function isFailure(result: TestResult): boolean {
  return result.status === "failed" || result.status === "timedOut";
}

async function writeServiceLogs(): Promise<void> {
  const project = process.env.E2E_COMPOSE_PROJECT;
  await mkdir(ARTIFACTS_DIR, { recursive: true });
  if (!project) {
    await writeFile(
      `${ARTIFACTS_DIR}/service-logs.txt`,
      "E2E_COMPOSE_PROJECT is not set, so no service logs were collected.\n",
    );
    return;
  }
  const status = await compose(project, ["ps", "--all"]).catch(
    (error: unknown) => `could not read the stack status: ${messageOf(error)}\n`,
  );
  const sections = await Promise.all(
    LOG_SERVICES.map(async (service) => {
      const logs = await compose(project, [
        "logs",
        "--no-color",
        "--timestamps",
        "--tail",
        "2000",
        service,
      ]).catch((error: unknown) => `could not collect logs: ${messageOf(error)}\n`);
      return `## ${service}: ${logs.length} bytes\n${logs || "(no output)\n"}`;
    }),
  );
  await writeFile(
    `${ARTIFACTS_DIR}/service-logs.txt`,
    [`## stack status (project ${project})`, status, ...sections].join("\n"),
  );
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "unknown error";
}
