# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @ui
Feature: Journeys through lists

  People in a family run a shopping trip together, a guest reads a list that was
  shared with them, and a deleted list comes back with its assignments.

  @wip
  Scenario: A family shops from one list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    When Anna creates the family shopping list "Groceries" for "Home" in the web app
    And Anna adds "Milk" and "Bread" to the open list
    And Anna assigns the item "Milk" to Ben
    And Ben checks the item "Milk" in his own browser
    Then Anna sees the item "Milk" as bought without reloading the page
    And Anna sees the item "Bread" to buy

  @wip
  Scenario: A guest reads a list that was shared for viewing
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna shares the list "Groceries" with Ben for viewing
    Then Ben sees the shared list "Groceries" as view only in his own browser
    And Ben is refused when he tries to change the item "Milk"

  @wip
  Scenario: A deleted list comes back with its assignment and mention
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "@Ben, buy the good coffee"
    And Ben has one unread inbox item about a mention by Anna in a list
    When Anna assigns the item "@Ben, buy the good coffee" to Ben
    And Anna deletes the list "Groceries"
    And Anna restores the list "Groceries" from the trash
    Then Anna sees the item "@Ben, buy the good coffee" assigned to Ben
    And Ben has one unread inbox item about a mention by Anna in a list
