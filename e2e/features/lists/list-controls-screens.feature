# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @ui
Feature: The controls to trash and share lists

  A person moves a list to the trash and shares a list from the
  lists page, on a desktop screen and on a phone. A person who can only view a
  list sees that, and has none of these controls.

  @screen:lists-desktop-trash-confirm
  Scenario: Moving a list to the trash asks for confirmation
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna chooses to move the list "Groceries" to the trash
    Then Anna is asked to confirm moving the list to the trash

  @screen:lists-mobile-actions
  Scenario: The list actions on a phone offer the trash
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the list actions of "Groceries" on a phone
    Then the list actions offer to move the list to the trash

  @screen:lists-desktop-view-only
  Scenario: A view sharee sees that the list is view only and has no list actions
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben has a personal shopping list "Groceries" with the item "Milk"
    And Ben has shared the list "Groceries" with Anna as view
    When Anna opens the shared list "Groceries"
    Then Anna sees that the list is view only
    And Anna has no way to assign the item "Milk"
    And Anna has no actions to share or delete the list

  @screen:lists-desktop-share
  Scenario: The list share dialog on a desktop screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the share dialog for the list "Groceries" on a desktop screen
    Then the list share dialog says that the list is not shared yet

  @screen:lists-mobile-share
  Scenario: The list share dialog on a phone
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the share dialog for the list "Groceries" on a phone
    Then the list share dialog says that the list is not shared yet

  @a11y
  Scenario: The list dialogs have no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna chooses to move the list "Groceries" to the trash
    Then the lists page has no accessibility violations in the light and dark themes
    When Anna opens the share dialog for the list "Groceries" on a desktop screen
    Then the list share dialog says that the list is not shared yet
    And the lists page has no accessibility violations in the light and dark themes

  @a11y
  Scenario: The list dialogs on a phone have no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries"
    When Anna opens the list actions of "Groceries" on a phone
    Then the list actions offer to move the list to the trash
    And the lists page has no accessibility violations in the light and dark themes
    When Anna chooses to move the list to the trash from the list actions
    Then the lists page has no accessibility violations in the light and dark themes
    When Anna opens the share dialog for the list "Groceries" on a phone
    Then the list share dialog says that the list is not shared yet
    And the lists page has no accessibility violations in the light and dark themes

  Scenario: A list is shared for editing straight away
    Given I am signed in as "Anna Kowalska", a regular member
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    When Anna shares the list "Groceries" with Ben for editing
    Then Anna sees Ben with access to the list "Groceries" as editing
