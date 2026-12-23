// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readAsUser } from "../read-as-user.js";
import { resolveContentTarget } from "../files/resolve-content-target.js";
import { generateContentTicket } from "../../domain/content-tickets/generate-content-ticket.js";
import { hashContentTicket } from "../../domain/content-tickets/hash-content-ticket.js";
import { toContentTicketPolicy } from "../../domain/content-tickets/to-content-ticket-policy.js";
import { insertContentTicket } from "../../infrastructure/content-tickets/insert-content-ticket.js";
import type {
  FileContentDependencies,
  IssueContentTicketInput,
  IssueContentTicketOutcome,
} from "../../types.js";

export const issueContentTicket = async (
  dependencies: Pick<FileContentDependencies, "db">,
  userId: string,
  input: IssueContentTicketInput,
  now: Date,
): Promise<IssueContentTicketOutcome> => {
  const ticket = generateContentTicket();
  const policy = toContentTicketPolicy(input.disposition);
  const expiresAt = new Date(now.getTime() + policy.lifetimeMs);
  return readAsUser(dependencies.db, userId, async (tx) => {
    const target = await resolveContentTarget(tx, input.fileId, input.versionId);
    if (target.outcome !== "found") {
      return target;
    }
    await insertContentTicket(tx, {
      ticketHash: hashContentTicket(ticket),
      userId,
      fileId: input.fileId,
      versionId: target.value.version.versionId,
      disposition: input.disposition,
      singleUse: policy.singleUse,
      expiresAt,
      genericName: input.genericName,
    });
    return { outcome: "found", value: { ticket, expiresAt } };
  });
};
