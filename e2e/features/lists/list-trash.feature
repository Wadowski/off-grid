# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 7 (deleting a list moves it to trash and hides its
# items through the list; restoring clears the trash mark; permanent deletion
# removes the list for good) and section 7 retention (trashed lists stay for the
# retention period).

@module:lists
Feature: Trash for lists

  Deleting a list moves it to the trash, where it can be restored. Its items
  are hidden together with the list.

  @wip
  Scenario: I delete a list and it goes to the trash
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna deletes the list "Groceries"
    Then Anna sees no list "Groceries" in her lists
    And Anna sees the list "Groceries" in her list trash

  @wip
  Scenario: I restore a deleted list with its items
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And Anna has deleted the list "Groceries"
    When Anna restores the list "Groceries"
    Then Anna sees the list "Groceries" in her lists
    And Anna sees the item "Milk" on the list "Groceries"

  @wip
  Scenario: An item I deleted on its own stays in the trash when its list is restored
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    And Anna has deleted the item "Bread"
    And Anna has deleted the list "Groceries"
    When Anna restores the list "Groceries"
    Then Anna sees the item "Milk" on the list "Groceries"
    And Anna sees no item "Bread" on the list "Groceries"

