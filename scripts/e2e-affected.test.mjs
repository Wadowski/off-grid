// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_TESTS_PER_RUN,
  countTests,
  grepFor,
  matrixFor,
  planFor,
  shardCount,
} from "./e2e-affected.mjs";

const tagsOf = (modules) => () => modules;

describe("planFor", () => {
  it("runs the scenarios of a changed module", () => {
    const plan = planFor(["modules/calendar/src/http/register-calendar-routes.ts"], tagsOf([]));

    assert.deepEqual(plan, { mode: "tags", modules: ["calendar"], reasons: [] });
    assert.equal(grepFor(plan), "@module:(calendar)");
  });

  it("also runs the modules that consume a changed module's events", () => {
    const plan = planFor(["modules/family/src/application/create-family.ts"], tagsOf([]));

    assert.deepEqual(plan.modules, ["calendar", "family"]);
  });

  it("runs the scenarios tagged in a changed feature file", () => {
    const plan = planFor(["e2e/features/family/invitations.feature"], tagsOf(["family"]));

    assert.deepEqual(plan.modules, ["family"]);
  });

  it("runs the full suite when a feature file has no module tag", () => {
    const plan = planFor(["e2e/features/misc/new.feature"], tagsOf([]));

    assert.equal(plan.mode, "full");
    assert.equal(grepFor(plan), null);
  });

  it("runs the scenarios of the module that install-host support code serves", () => {
    const plan = planFor(["e2e/support/install-host/run-install-host.ts"], tagsOf([]));

    assert.deepEqual(plan, { mode: "tags", modules: ["system"], reasons: [] });
    assert.equal(grepFor(plan), "@module:(system)");
  });

  it("runs no scenario for other shared code and unknown paths", () => {
    for (const file of [
      "packages/event-bus/src/deliver-one.ts",
      "apps/main-server/src/server.ts",
      "e2e/support/world.ts",
      "e2e/steps/calendar.steps.ts",
      "scripts/check-dco.mjs",
      "pnpm-lock.yaml",
      "something/new.ts",
    ]) {
      const plan = planFor([file], tagsOf([]));
      assert.deepEqual(plan, { mode: "none", modules: [], reasons: [] }, file);
    }
  });

  it("runs nothing for documentation and agent configuration", () => {
    const plan = planFor(
      ["docs/adr/0030-new.md", ".claude/skills/linear-issue/SKILL.md", "README.md"],
      tagsOf([]),
    );

    assert.deepEqual(plan, { mode: "none", modules: [], reasons: [] });
    assert.equal(grepFor(plan), null);
  });

  it("combines modules and makes one grep for them", () => {
    const plan = planFor(
      ["modules/lists/src/a.ts", "modules/notes/src/b.ts", "docs/x.md"],
      tagsOf([]),
    );

    assert.equal(grepFor(plan), "@module:(lists|notes)");
  });

  it("keeps the modules of the other changed files when a path runs no scenario", () => {
    const plan = planFor(["modules/notes/src/a.ts", "packages/db/src/index.ts"], tagsOf([]));

    assert.deepEqual(plan.modules, ["notes"]);
    assert.equal(plan.mode, "tags");
  });
});

describe("grepFor with smoke", () => {
  it("adds the smoke scenarios to the module selection", () => {
    const plan = planFor(["modules/notes/src/a.ts"], tagsOf([]));

    assert.equal(grepFor(plan, { withSmoke: true }), "@smoke|@module:(notes)");
  });

  it("runs only smoke when no scenario is affected", () => {
    const plan = planFor(["README.md"], tagsOf([]));

    assert.equal(grepFor(plan, { withSmoke: true }), "@smoke");
  });

  it("keeps the full suite when the plan is full", () => {
    const plan = planFor(["e2e/features/misc/new.feature"], tagsOf([]));

    assert.equal(grepFor(plan, { withSmoke: true }), null);
  });
});

describe("matrixFor", () => {
  it("runs nothing for no tests", () => {
    assert.deepEqual(matrixFor(0), { count: 0, total: 0, shards: [] });
  });

  it("uses one shard for a small selection", () => {
    assert.deepEqual(matrixFor(40), { count: 40, total: 1, shards: [1] });
  });

  it("splits a large selection into concurrent shards", () => {
    assert.deepEqual(matrixFor(538), { count: 538, total: 4, shards: [1, 2, 3, 4] });
  });

  it("never puts more than the maximum in one shard", () => {
    for (const count of [1, 149, 150, 151, 299, 300, 301, 600, 1500, 5000]) {
      const { total } = matrixFor(count);
      assert.ok(Math.ceil(count / total) <= MAX_TESTS_PER_RUN, `${count} tests, ${total} shards`);
    }
    assert.equal(shardCount(0), 0);
  });
});

describe("countTests", () => {
  it("counts the tests of nested suites", () => {
    const list = {
      suites: [
        { specs: [{ tests: [{}, {}] }], suites: [{ specs: [{ tests: [{}] }] }] },
        { specs: [{ tests: [{}] }] },
      ],
    };

    assert.equal(countTests(list), 4);
  });
});
