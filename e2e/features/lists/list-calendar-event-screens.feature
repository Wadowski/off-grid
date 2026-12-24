# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:lists @module:relations @module:calendar @ui
Feature: Planning a shopping trip from a shopping list

  A person creates a calendar event from a shopping list. The list shows the
  event and the event shows the list, so either one leads to the other.

  @screen:lists-desktop-event-empty
  Scenario: A shopping list offers to create a calendar event
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    Then the list offers to create a calendar event

  @screen:lists-desktop-event-form
  Scenario: The event form starts with the list name and the list's default calendar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna starts creating a calendar event from the list
    Then the event form has the title "Groceries"
    And the event form has Anna's default calendar chosen

  Scenario: A family list starts on that family's default calendar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna belongs to the family "Home" with "Ben Kowalski" as a member
    And Anna has a family shopping list "Groceries" in the family "Home" with the item "Milk"
    And the family calendar for the list "Groceries" is ready
    When Anna opens the list "Groceries" on a desktop
    And Anna starts creating a calendar event from the list
    Then the event form has the family's default calendar chosen for the list "Groceries"
    And the event form offers no personal calendar

  Scenario: Cancelling the event form creates nothing
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna starts creating a calendar event from the list
    And Anna cancels the event form
    Then the list shows no linked event
    And Anna has no calendar event "Groceries"

  Scenario: A failed save keeps the form with what I entered
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    And saving an event from a list fails
    When Anna opens the list "Groceries" on a desktop
    And Anna starts creating a calendar event from the list
    And Anna tries to save the event "Weekly shop"
    Then the event form keeps the title "Weekly shop" and says it could not save

  @screen:lists-desktop-event-linked
  Scenario: A created event is shown in the event card with no way to remove it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna creates the event "Weekly shop" from the list
    Then the list shows the linked event "Weekly shop"
    And the event card offers no way to remove the event "Weekly shop"

  Scenario: A created event opens from the list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna creates the event "Weekly shop" from the list
    And Anna opens the event "Weekly shop" from the list
    Then the calendar event "Weekly shop" is open

  Scenario: The event shows the list and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a desktop
    And Anna creates the event "Weekly shop" from the list
    And Anna opens the event "Weekly shop" from the list
    Then the event details show the linked list "Groceries"
    When Anna opens the list "Groceries" from the event details
    Then the list "Groceries" is shown

  @screen:lists-mobile-event-linked
  Scenario: On a phone I create an event and see it on the list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    When Anna opens the list "Groceries" on a phone
    And Anna creates the event "Weekly shop" from the list on a phone
    Then the list shows the linked event "Weekly shop"
    And the list offers to create a calendar event

  Scenario: A general list offers no calendar event
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal general list "Chores" with the item "Dishes"
    When Anna opens the list "Chores" on a desktop
    Then the list offers no calendar event

  Scenario: A view-only sharee is offered no calendar event
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    When Ben opens the list "Groceries" on a desktop
    Then the list offers no calendar event

  Scenario: On a phone a view-only sharee is offered no calendar event
    Given I am signed in as "Ben Kowalski", a regular member
    And Ben belongs to a family of his own
    And Anna has shared the list "Groceries" with Ben as view only with the item "Milk"
    When Ben opens the list "Groceries" on a phone
    Then the list offers no calendar event

  @a11y
  Scenario: A list with a linked event has no accessibility violations in light and dark
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal shopping list "Groceries" with the items "Milk" and "Bread"
    And Anna has created the event "Weekly shop" from the list "Groceries"
    When Anna opens the list "Groceries" in the light theme
    Then the list detail has no accessibility violations
    When Anna opens the list "Groceries" in the dark theme
    Then the list detail has no accessibility violations
