# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists
Feature: Items on a list

  A person adds items to a list and marks them as done. The statuses of an
  item depend on the type of its list: a shopping item is to buy or bought, a
  general item is open or done.

  Scenario: I add an item to a list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna types the item "Milk" into the list "Groceries" and presses Enter
    Then Anna sees the item "Milk" on the list "Groceries"
    And the item "Milk" is to buy

  Scenario: I mark a shopping item as bought
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna marks the item "Milk" as bought
    Then the item "Milk" is bought
    And the item "Milk" is checked

  Scenario: I uncheck an item that I marked as bought
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" marked as bought
    When Anna unchecks the item "Milk"
    Then the item "Milk" is to buy
    And the item "Milk" is not checked

  Scenario: I mark a general item as done
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Chores" with the item "Dishes"
    When Anna checks the item "Dishes"
    Then the item "Dishes" is done

  Scenario: A change to an item that someone else already changed is refused
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    And Anna and Ben have both opened the item "Milk"
    And Anna has marked the item "Milk" as bought
    When Ben marks the item "Milk" as bought
    Then Ben is told the item was changed by someone else

  Scenario: I mark an item as bought from its actions
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna chooses to mark the item "Milk" as bought from its actions
    Then the item "Milk" is bought

  @ui @screen:lists-desktop-detail
  Scenario: The list detail shows its items, their statuses and the done group
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" marked as bought and the item "Bread" to buy
    When Anna opens the list "Groceries"
    Then Anna sees the item "Milk" as bought
    And Anna sees the item "Bread" to buy
    And Anna sees the done group below the open items

  @a11y
  Scenario: I check an item with the keyboard
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And Anna has opened the list "Groceries"
    When Anna moves to the checkbox of the item "Milk" with the keyboard
    And Anna presses Space on the checkbox of the item "Milk"
    Then the item "Milk" is bought
    And the checkbox of the item "Milk" is checked

  Scenario: Adding an item with Enter keeps the add field focused and empty
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    And Anna has opened the list "Groceries"
    When Anna types "Eggs" in the add field and presses Enter
    Then Anna sees the item "Eggs" on the list "Groceries"
    And the add field is empty and focused

  Scenario: A change made by Ben appears for Anna without a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    And Anna has opened the list "Groceries"
    When Ben marks the item "Milk" as bought
    Then Anna sees the item "Milk" as bought without reloading the page
    And Anna is told the list was changed by someone else

  Scenario: A view sharee cannot check or add items
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben has a personal shopping list "Groceries" with the item "Milk"
    And Ben has shared the list "Groceries" with Anna as view
    When Anna opens the shared list "Groceries"
    Then Anna sees the item "Milk" without a checkbox
    And Anna sees no add field on the list "Groceries"

  @a11y
  Scenario: The list detail with items has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" marked as bought and the item "Bread" to buy
    When Anna opens the list "Groceries"
    Then Anna sees the item "Bread" to buy
    And the lists page has no accessibility violations in the light and dark themes
