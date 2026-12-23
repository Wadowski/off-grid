# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @ui
Feature: Planning a shopping trip from a shopping list

  A person creates a calendar event from a shopping list. The list shows the
  event and the event shows the list, so either one leads to the other.

  @wip @screen:lists-desktop-event-empty
  Scenario: A shopping list offers to create a calendar event
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    Then the list offers to create a calendar event

  @wip @screen:lists-desktop-event-form
  Scenario: The event form starts with the list name and the list's default calendar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna starts creating a calendar event from the list
    Then the event form has the title "Groceries"
    And the event form has Anna's default calendar chosen

  @wip @screen:lists-desktop-event-linked
  Scenario: A created event is shown on the list and opens from there
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna creates the event "Weekly shop" from the list
    Then the list shows the linked event "Weekly shop"
    And the list offers no way to remove the event "Weekly shop"
    When Anna opens the event "Weekly shop" from the list
    Then the event details of "Weekly shop" are shown

  @wip
  Scenario: The event shows the list and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna creates the event "Weekly shop" from the list
    And Anna opens the event "Weekly shop" from the list
    Then the event details show the linked list "Groceries"
    When Anna opens the list "Groceries" from the event details
    Then the list "Groceries" is shown

  @wip @screen:lists-mobile-event-linked
  Scenario: On a phone I create an event and see it on the list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a phone
    And Anna creates the event "Weekly shop" from the list on a phone
    Then the list shows the linked event "Weekly shop"
    And the list offers to create a calendar event

  @wip
  Scenario: A general list offers no calendar event
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Chores" with the item "Dishes"
    When Anna opens the list "Chores" on a desktop
    Then the list offers no calendar event

  @wip
  Scenario: A view-only sharee is offered no calendar event
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    When Ben opens the list "Groceries" on a desktop
    Then the list offers no calendar event

  @wip @a11y
  Scenario: A list with a linked event has no accessibility violations in light and dark
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    And Anna has created the event "Weekly shop" from the list "Groceries"
    When Anna opens the list "Groceries" in the light theme
    Then the list detail has no accessibility violations
    When Anna opens the list "Groceries" in the dark theme
    Then the list detail has no accessibility violations
