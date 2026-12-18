# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 10 (a list is a linkable entity; a link is visible
# only to people who can see both ends; items are not linkable). ADR 0060 and
# ADR 0055 (the same rules as notes).

@module:lists @module:relations
Feature: Links from lists to notes and files

  A person can link a list to a note or to a file, and sees the link on both
  the list and the note or file. A link never reveals an item the person cannot
  see.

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
  Scenario: A link to a list is hidden from a person who cannot see the list
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    And Anna has a personal note "Dinner plan"
    And Anna has linked the list "Groceries" to the note "Dinner plan"
    And Ben belongs to a family of his own
    And Anna has shared the note "Dinner plan" with Ben for viewing
    When Ben opens the note "Dinner plan"
    Then Ben sees no list "Groceries" in the links of the note "Dinner plan"

