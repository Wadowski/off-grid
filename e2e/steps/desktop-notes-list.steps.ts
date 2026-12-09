// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createBdd } from "playwright-bdd";
import { test } from "../support/fixtures.js";

const { Given, When, Then } = createBdd(test);

const notImplemented = (world: unknown, phrase: string, values: readonly string[]): never => {
  throw new Error(`The step "${phrase}" is not implemented yet (${values.join(", ")}).`);
};

Given(
  /^Anna has a personal note "([^"]*)" with the excerpt "([^"]*)" tagged "([^"]*)"$/,
  ({ world }, value0: string, value1: string, value2: string) =>
    notImplemented(world, "Anna has a personal note with an excerpt and a tag", [
      value0,
      value1,
      value2,
    ]),
);

Given(
  /^Anna has a personal note "([^"]*)" with the excerpt "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "Anna has a personal note with an excerpt", [value0, value1]),
);

Given(
  /^Anna has a personal note "([^"]*)" and a personal note "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "Anna has two personal notes", [value0, value1]),
);

Given(/^Anna has a personal note "([^"]*)" outside any folder$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna has a personal note outside any folder", [value0]),
);

Given(
  /^Anna has a personal note "([^"]*)" shared with "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "Anna has a shared personal note", [value0, value1]),
);

Given(/^Anna has a personal note "([^"]*)" that is not shared$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna has an unshared personal note", [value0]),
);

Given(
  /^Anna has a personal note "([^"]*)" with (\d+) of (\d+) to-dos done$/,
  ({ world }, value0: string, value1: string, value2: string) =>
    notImplemented(world, "Anna has a personal note with to-dos", [value0, value1, value2]),
);

Given(/^Anna has a personal note "([^"]*)" without a checklist$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna has a personal note without a checklist", [value0]),
);

Given(
  /^Anna has a personal note "([^"]*)" with a table and an image$/,
  ({ world }, value0: string) =>
    notImplemented(world, "Anna has a personal note with a table and an image", [value0]),
);

Given(
  /^Anna has a personal note "([^"]*)" created first and a personal note "([^"]*)" created second$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "Anna has two personal notes created in order", [value0, value1]),
);

Given(/^Anna has (\d+) personal notes$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna has many personal notes", [value0]),
);

Given(
  /^Anna belongs to the family "([^"]*)" with a note "([^"]*)" outside any folder$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "Anna belongs to a family with a note", [value0, value1]),
);

Given("the notes list loads slowly", ({ world }) =>
  notImplemented(world, "the notes list loads slowly", []),
);

Given("the next notes list request fails", ({ world }) =>
  notImplemented(world, "the next notes list request fails", []),
);

When(/^Anna opens the family "([^"]*)" in the collections rail$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna opens a family in the collections rail", [value0]),
);

When(/^Anna opens the "([^"]*)" view in the collections rail$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna opens a smart view in the collections rail", [value0]),
);

When(/^Anna clicks the card "([^"]*)" in the notes list$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna clicks a note card", [value0]),
);

When(/^Anna filters the notes list with "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna filters the notes list", [value0]),
);

When(/^Anna clicks "([^"]*)" in the notes list$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna clicks a button in the notes list", [value0]),
);

When(/^Anna sorts the notes list by "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna sorts the notes list", [value0]),
);

When(/^Anna scrolls the notes list to its end$/, ({ world }) =>
  notImplemented(world, "Anna scrolls the notes list to its end", []),
);

When(
  /^the note "([^"]*)" is renamed to "([^"]*)" in another session$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "a note is renamed in another session", [value0, value1]),
);

When("the notes list is told that notes changed", ({ world }) =>
  notImplemented(world, "the notes list is told that notes changed", []),
);

Then(
  /^the notes list shows a card for "([^"]*)" with its excerpt and the tag "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "the notes list shows a card with excerpt and tag", [value0, value1]),
);

Then("the card shows the time it was last updated", ({ world }) =>
  notImplemented(world, "the card shows the time it was last updated", []),
);

Then(
  /^the card for "([^"]*)" shows the folder label "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "the card shows the folder label", [value0, value1]),
);

Then(
  /^the card for "([^"]*)" shows the sharing indicator "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "the card shows the sharing indicator", [value0, value1]),
);

Then(/^the card for "([^"]*)" does not show a sharing indicator$/, ({ world }, value0: string) =>
  notImplemented(world, "the card shows no sharing indicator", [value0]),
);

Then(
  /^the card for "([^"]*)" shows the progress "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "the card shows progress", [value0, value1]),
);

Then(/^the card for "([^"]*)" shows no progress$/, ({ world }, value0: string) =>
  notImplemented(world, "the card shows no progress", [value0]),
);

Then(
  /^the card for "([^"]*)" shows no reading time, thumbnail or table count$/,
  ({ world }, value0: string) =>
    notImplemented(world, "the card shows no reading time, thumbnail or table count", [value0]),
);

Then(/^the notes list shows only the card "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows only one card", [value0]),
);

Then(/^the notes list count reads "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list count reads", [value0]),
);

Then(/^the card "([^"]*)" is marked as the current note$/, ({ world }, value0: string) =>
  notImplemented(world, "the card is marked as the current note", [value0]),
);

Then(/^the address shows the note "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the address shows the note", [value0]),
);

Then(/^the notes list shows the message "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows a message", [value0]),
);

Then("the notes list sort control is disabled", ({ world }) =>
  notImplemented(world, "the notes list sort control is disabled", []),
);

Then(
  /^the notes list shows the cards in the order "([^"]*)", "([^"]*)"$/,
  ({ world }, value0: string, value1: string) =>
    notImplemented(world, "the notes list shows the cards in order", [value0, value1]),
);

Then(/^the notes list shows (\d+) cards$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows a number of cards", [value0]),
);

Then(/^the notes list shows the hint "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows a hint", [value0]),
);

Then("the notes list shows a loading skeleton", ({ world }) =>
  notImplemented(world, "the notes list shows a loading skeleton", []),
);

Then(/^the notes list shows the card "([^"]*)" once loaded$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows a card once loaded", [value0]),
);

Then(/^the notes list shows the error "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows an error", [value0]),
);

Then(/^the notes list shows a card for "([^"]*)"$/, ({ world }, value0: string) =>
  notImplemented(world, "the notes list shows a card for a title", [value0]),
);

Then(/^Anna can open the card "([^"]*)" with the keyboard$/, ({ world }, value0: string) =>
  notImplemented(world, "Anna can open a card with the keyboard", [value0]),
);

Then("the notes page has no accessibility violations in light and dark themes", ({ world }) =>
  notImplemented(world, "the notes page has no accessibility violations", []),
);
