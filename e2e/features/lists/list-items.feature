# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 2 (item status comes from the lookup table of the
# list type; checked is derived from status; check and uncheck are version
# checked) and section 6 (a stale change is refused with a conflict).

@module:lists
Feature: Items on a list

  A person adds items to a list and marks them as done. The statuses of an
  item depend on the type of its list: a shopping item is to buy or bought, a
  general item is open or done.

  @wip
  Scenario: I add an item to a list
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries"
    When Anna adds the item "Milk" to the list "Groceries"
    Then Anna sees the item "Milk" on the list "Groceries"
    And the item "Milk" is to buy

  @wip
  Scenario: I mark a shopping item as bought
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna marks the item "Milk" as bought
    Then the item "Milk" is bought
    And the item "Milk" is checked

  @wip
  Scenario: I uncheck an item that I marked as bought
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Milk" marked as bought
    When Anna unchecks the item "Milk"
    Then the item "Milk" is to buy
    And the item "Milk" is not checked

  @wip
  Scenario: I mark a general item as done
    Given Anna is signed in
    And Anna has a personal general list "Chores" with the item "Dishes"
    When Anna checks the item "Dishes"
    Then the item "Dishes" is done

  @wip
  Scenario: A change to an item that someone else already changed is refused
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    And Anna and Ben have both opened the item "Milk"
    And Anna has marked the item "Milk" as bought
    When Ben marks the item "Milk" as bought
    Then Ben is told the item was changed by someone else

