// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { compose } from "./stack.js";

const NOTES_SUBSCRIBERS = ["notes-family-member-role", "notes-sharer-left-family"] as const;

// Reads the notes membership rows for one family and the event-bus positions, so a timed-out
// picker scenario shows whether the membership event reached the notes projection at all.
// Runs as the database superuser inside the stack's db container; it only reads.
export async function membershipDiagnosis(familyId: string): Promise<string> {
  const project = process.env.E2E_COMPOSE_PROJECT;
  if (project === undefined || project === "") {
    return "membership diagnosis skipped: E2E_COMPOSE_PROJECT is not set";
  }
  if (!/^[0-9a-f-]{36}$/i.test(familyId)) {
    return `membership diagnosis skipped: family id is not a uuid (${familyId})`;
  }
  const subscriberList = NOTES_SUBSCRIBERS.map((name) => `'${name}'`).join(", ");
  const sql = [
    `SELECT 'member', user_id::text || ' is_member=' || is_member::text || ' source_version=' || source_version::text`,
    `FROM notes.family_membership WHERE family_id = '${familyId}'`,
    `UNION ALL SELECT 'event', sequence::text || ' ' || type || ' family=' || COALESCE(family_id::text, '-') || ' payload=' || payload::text`,
    `FROM (SELECT * FROM outbox.event WHERE type IN ('family-created-v1', 'family-member-added-v1') ORDER BY sequence DESC LIMIT 40) recent`,
    `UNION ALL SELECT 'head', COALESCE(MAX(sequence)::text, '0') FROM outbox.event`,
    `UNION ALL SELECT 'cursor', subscriber || ' last_sequence=' || last_sequence::text`,
    `FROM outbox.subscriber_cursor WHERE subscriber IN (${subscriberList})`,
    `UNION ALL SELECT 'dead_letter', COUNT(*)::text FROM outbox.dead_letter`,
  ].join(" ");
  const output = await compose(project, [
    "exec",
    "-T",
    "db",
    "psql",
    "-U",
    "postgres",
    "-d",
    "offgrid",
    "-At",
    "-F",
    " | ",
    "-c",
    sql,
  ]);
  const lines = output
    .trim()
    .split("\n")
    .filter((line) => line.length > 0);
  return `membership diagnosis for family ${familyId}:\n${lines.join("\n")}`;
}
