# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 1 (a family note is visible to and writable by
# every member of the family; a note that is not visible is not found) and
# section 5 (version check on save).

@module:notes
Feature: Family notes

  A family note belongs to the family. Every member can read and edit it, and
  nobody outside the family can see that it exists.

  @wip
  Scenario: A family member sees a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    When Ben opens the notes of the family "Home"
    Then Ben sees the note "Weekly menu"

  @wip
  Scenario: A family member edits a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" with the content "Pasta" in the family "Home"
    When Ben edits the note "Weekly menu" to the content "Pasta and salad"
    Then the note "Weekly menu" has the content "Pasta and salad"

  @wip
  Scenario: A new family note belongs to the active family
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna's active family is "Home"
    When Anna creates a family note "Weekly menu"
    Then Ben sees the note "Weekly menu" in the notes of the family "Home"

  @wip
  Scenario: Two members saving the same version conflict
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" with the content "Pasta" in the family "Home"
    And Anna and Ben have both opened the note "Weekly menu"
    And Anna has saved the note "Weekly menu" with the content "Pasta and salad"
    When Ben saves the note "Weekly menu" with the content "Pasta and soup"
    Then Ben is told the note was changed in the meantime
    And the note "Weekly menu" has the content "Pasta and salad"

  @wip
  Scenario: Someone outside the family cannot find a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" in the family "Home"
    When Cara tries to open the note "Weekly menu"
    Then Cara is told the note cannot be found

  @wip
  Scenario: Someone outside the family cannot edit a family note
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" with the content "Pasta" in the family "Home"
    When Cara tries to edit the note "Weekly menu"
    Then Cara is told the note cannot be found
    And the note "Weekly menu" has the content "Pasta"

  @wip
  Scenario: A former member cannot find the family notes
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" in the family "Home"
    And Ben has left the family "Home"
    When Ben tries to open the note "Weekly menu"
    Then Ben is told the note cannot be found
