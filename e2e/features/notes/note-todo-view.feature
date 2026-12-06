# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: the to-do view is not fixed by an ADR; OG-235 decides it and these
# scenarios state only what OG-226 lists (notes with open checklist items, and
# ticking an item in Preview). ADR 0053 section 5 (a save is checked by
# version).

@module:notes
Feature: Notes to-do view

  The to-do view lists the notes that still have open checklist items, with
  how far each one is. A person ticks an item in the Preview of a note and
  the text of the note changes with it.

  @wip
  Scenario: A note with an open checklist item is in the to-do view
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna opens the notes to-do view
    Then Anna sees the note "Packing" in the to-do view

  @wip
  Scenario: The to-do view shows how many items are done
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And the checklist item "Passport" of the note "Packing" is ticked
    When Anna opens the notes to-do view
    Then the note "Packing" shows 1 of 2 items done

  @wip
  Scenario: A note without a checklist is not in the to-do view
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna opens the notes to-do view
    Then Anna sees no note "Gift ideas" in the to-do view

  @wip
  Scenario: I tick an item in Preview and the text changes
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna ticks the item "Passport" in the Preview of the note "Packing"
    Then the checklist item "Passport" of the note "Packing" is ticked
    And the checklist item "Charger" of the note "Packing" is not ticked

  @wip
  Scenario: Ticking an item updates the to-do view
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    When Anna ticks the item "Passport" in the Preview of the note "Packing"
    And Anna opens the notes to-do view
    Then the note "Packing" shows 1 of 2 items done

  @wip
  Scenario: I untick an item in Preview
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And the checklist item "Passport" of the note "Packing" is ticked
    When Anna unticks the item "Passport" in the Preview of the note "Packing"
    Then the checklist item "Passport" of the note "Packing" is not ticked

  @wip
  Scenario: A note leaves the to-do view when every item is done
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And the checklist item "Passport" of the note "Packing" is ticked
    When Anna ticks the item "Charger" in the Preview of the note "Packing"
    And Anna opens the notes to-do view
    Then Anna sees no note "Packing" in the to-do view

  @wip
  Scenario: A trashed note is not in the to-do view
    Given Anna is signed in
    And Anna has a personal note "Packing" with the checklist items "Passport" and "Charger"
    And Anna has deleted the note "Packing"
    When Anna opens the notes to-do view
    Then Anna sees no note "Packing" in the to-do view

  @wip
  Scenario: A family note with open items is in the to-do view of every member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Shopping" with the checklist items "Milk" and "Bread" in the family "Home"
    When Ben opens the notes to-do view
    Then Ben sees the note "Shopping" in the to-do view
