# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @ui
Feature: The phone lists screens with the collections, the list and the list detail

  On a phone the lists page opens on the Collections screen, which lists the
  personal, shopping and family lists with their counts, the shared lists and
  the trash. A collection opens its lists. A list opens its items, where a
  person checks items off, assigns them, opens their actions and adds items.

  @screen:lists-mobile-collections
  Scenario: The Collections screen lists the collections with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the lists page on a phone
    Then the Collections screen lists the General collection
    And the Collections screen lists the Shopping collection with a count of 1
    And the Collections screen lists the Personal collection
    And the Collections screen lists the Trash row

  Scenario: Opening a collection shows its lists with a link back to the collections
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the lists page on a phone
    And Anna opens the Shopping collection
    Then the lists screen shows the list "Groceries"
    When Anna goes back to the collections
    Then the Collections screen is shown

  @screen:lists-mobile-detail
  Scenario: Opening a shopping list shows its items with the To buy and Bought counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a phone
    Then the list detail shows the item "Milk"
    And the list detail toggle shows "To buy · 2" and "Bought · 0"

  Scenario: Tapping the checkbox of a shopping item marks it bought and again marks it to buy
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the list "Groceries" on a phone
    And Anna taps the checkbox of the item "Milk"
    Then the item "Milk" is bought
    When Anna taps the checkbox of the item "Milk"
    Then the item "Milk" is to buy

  Scenario: Tapping the checkbox of a general item marks it done
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Chores" with the item "Dishes"
    When Anna opens the list "Chores" on a phone
    And Anna taps the checkbox of the item "Dishes"
    Then the item "Dishes" is done

  Scenario: Marking an item bought from the item actions
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the list "Groceries" on a phone
    And Anna opens the actions of the item "Milk"
    And Anna chooses to mark the item as bought
    Then the item "Milk" is bought

  Scenario: Anna assigns an item to Ben from the item row
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk" shared with Ben for editing
    When Anna opens the list "Groceries" on a phone
    And Anna opens the assignee sheet of the item "Milk"
    And Anna assigns the item "Milk" to "Ben Kowalski"
    Then the item "Milk" is assigned to "Ben Kowalski"

  Scenario: Adding an item with Enter keeps the field focused and empty
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the list "Groceries" on a phone
    And Anna types the item "Eggs" into the add field and presses Enter
    Then Anna sees the item "Eggs" on the list "Groceries"
    And the add field is focused and empty

  Scenario: A view-only sharee sees no checkbox actions, item actions or add field
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    When Ben opens the list "Groceries" on a phone
    Then the item "Milk" has no checkbox action
    And the item "Milk" has no actions
    And the list detail shows no add field

  @screen:lists-mobile-trash
  Scenario: Trash on a phone restores a deleted list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has deleted the personal shopping list "Old list"
    When Anna opens the trash on a phone
    And Anna restores the list "Old list"
    Then the trash no longer shows the list "Old list"

  @screen:lists-mobile-empty
  Scenario: An empty list shows the empty hint
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the list "Groceries" on a phone
    Then the list detail shows "No items yet" with the hint "Add the first item below."

  @screen:lists-mobile-loading
  Scenario: The list detail shows a loading skeleton while its items load
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    And the list items load slowly
    When Anna opens the list "Groceries" on a phone
    Then the list detail shows a loading skeleton

  @a11y
  Scenario: The item actions are reachable by keyboard and are announced
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the list "Groceries" on a phone
    And Anna opens the actions of the item "Milk" with the keyboard
    Then the item actions are announced to assistive technology

  @a11y
  Scenario: The list detail has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the list "Groceries" on a phone in the light theme
    Then the list detail shows the item "Milk"
    And the list detail has no accessibility violations
    When Anna opens the list "Groceries" on a phone in the dark theme
    Then the list detail shows the item "Milk"
    And the list detail has no accessibility violations

  @a11y
  Scenario: The Collections and collection screens have no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the item "Milk"
    When Anna opens the lists page on a phone
    Then the Collections screen lists the Shopping collection with a count of 1
    And the lists page has no accessibility violations in the light and dark themes
    When Anna opens the Shopping collection
    Then the lists screen shows the list "Groceries"
    And the lists page has no accessibility violations in the light and dark themes
