# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 10 (a list is a linkable entity; a link is visible
# only to people who can see both ends; items are not linkable). ADR 0060 and
# ADR 0055 (the same rules as notes: trash hides a link, restore shows it, a
# view sharee cannot create or delete a link). ADR 0070 (a person a list is
# shared with sees its links; two lists cannot be linked).

@module:lists @module:relations
Feature: Links from lists to notes, files and events

  A person can link a list to a note, a file or a calendar event, and sees the
  link on both ends. A link never reveals an item the person cannot see.

  @wip
  Scenario: I link a list to a note
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    When Anna links the list "Groceries" to the note "Dinner plan"
    Then Anna sees the note "Dinner plan" in the links of the list "Groceries"
    And Anna sees the list "Groceries" in the links of the note "Dinner plan"

  @wip
  Scenario: I link a list to a file
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has a file "Recipe.pdf" in the family drive of "Home"
    When Anna links the list "Groceries" to the file "Recipe.pdf"
    Then Anna sees the file "Recipe.pdf" in the links of the list "Groceries"
    And Anna sees the list "Groceries" in the links of the file "Recipe.pdf"

  @wip
  Scenario: A list shows in the links of an event
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal shopping list "Groceries"
    And Anna has an event "Dinner party" in a family calendar of "Home"
    When Anna links the list "Groceries" to the event "Dinner party"
    Then Anna sees the list "Groceries" in the links of the event "Dinner party"
    And Anna sees the event "Dinner party" in the links of the list "Groceries"

  @wip
  Scenario: I remove the link between a list and a note
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has linked the list "Groceries" to the note "Dinner plan"
    When Anna removes the link between the list "Groceries" and the note "Dinner plan"
    Then Anna sees no note "Dinner plan" in the links of the list "Groceries"
    And Anna sees no list "Groceries" in the links of the note "Dinner plan"

  @wip
  Scenario: A list cannot be linked to another list
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal shopping list "Hardware"
    When Anna tries to link the list "Groceries" to the list "Hardware"
    Then Anna is told lists cannot be linked to each other

  @wip
  Scenario: A trashed list is hidden from the links of a note and shows again when restored
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has linked the list "Groceries" to the note "Dinner plan"
    When Anna moves the list "Groceries" to the trash
    Then Anna sees no list "Groceries" in the links of the note "Dinner plan"
    When Anna restores the list "Groceries" from the trash
    Then Anna sees the list "Groceries" in the links of the note "Dinner plan"

  @wip
  Scenario: A link to a list is hidden from a person who cannot see the list
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has linked the list "Groceries" to the note "Dinner plan"
    And Ben belongs to a family of his own
    And Anna has shared the note "Dinner plan" with Ben for viewing
    When Ben opens the links of the note "Dinner plan"
    Then Ben sees no list "Groceries" in the links of the note "Dinner plan"

  @wip
  Scenario: A person a list is shared with sees its links
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has linked the list "Groceries" to the note "Dinner plan"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Anna has shared the note "Dinner plan" with Ben for viewing
    When Ben opens the links of the list "Groceries"
    Then Ben sees the note "Dinner plan" in the links of the list "Groceries"

  @wip
  Scenario: A person with view access to a list cannot link it
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Anna has shared the note "Dinner plan" with Ben for editing
    When Ben tries to link the list "Groceries" to the note "Dinner plan"
    Then Ben is told he may not change the links of the list
