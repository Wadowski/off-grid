# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 1 (a list has one owner and a title) and section 5
# (a view share reads and changes nothing).

@module:lists @ui
Feature: Creating and renaming lists on the lists screens

  A person creates a list from the lists page and gives it a title, a type and
  a space. A person who may change a list renames it from its detail.

  @wip
  Scenario: A list created from a family view belongs to the family and opens
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna belongs to the family "Kowalski" with a general list "Chores"
    When Anna opens the lists of the family "Kowalski" on a desktop screen
    And Anna creates the list "Camping" from the lists page
    Then the detail of the list "Camping" is open
    And the list card for "Camping" shows the label "Kowalski"

  @wip @screen:lists-mobile-create
  Scenario: On a phone I create a list
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a phone
    And Anna opens the Shopping collection
    And Anna starts a new list
    And Anna enters the list title "Groceries"
    And Anna confirms the new list
    Then the phone detail of the list "Groceries" is open

  @wip
  Scenario: I rename a list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Books" without items
    When Anna opens the list "Books" on a desktop screen
    And Anna renames the list to "Books to read"
    Then the list detail has the title "Books to read"
    And the lists pane shows a card titled "Books to read"

  @wip @screen:lists-mobile-rename
  Scenario: On a phone I rename a list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the list "Groceries" on a phone
    And Anna starts renaming the list
    And Anna enters the list title "Weekly groceries"
    And Anna confirms the new name
    Then the phone detail of the list "Weekly groceries" is open

  @wip
  Scenario: A person with view access is not offered rename
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    When Ben opens the list "Groceries" on a phone
    Then Ben is not offered to rename the list

  @wip @a11y @screen:lists-desktop-create
  Scenario: The new list dialog has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the lists page on a desktop screen
    And Anna starts a new list
    Then the open overlay has no serious accessibility violations in the light theme
    And the open overlay has no serious accessibility violations in the dark theme
