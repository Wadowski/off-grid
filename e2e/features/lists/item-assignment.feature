# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 3 (an item has at most one assignee, chosen
# from the people who can see the list; assignment does not notify).

@module:lists
Feature: Assigning items

  A person assigns an item on a family list to one family member, so that
  everybody sees who is taking care of it.

  @wip
  Scenario: I assign an item to a family member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    When Anna assigns the item "Milk" to Ben
    Then Anna sees the item "Milk" assigned to Ben
    And Ben sees the item "Milk" assigned to Ben

  @wip
  Scenario: An assignment does not send a notice
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    When Anna assigns the item "Milk" to Ben
    Then Ben has no unread inbox items

