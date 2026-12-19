# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0073 (the event and the link are made through the calendar and
# links APIs, and a failed link removes the event). ADR 0071 (a list is a
# linkable entity; a link is visible only to people who see both ends).
# Only shopping lists create an event from the list.

@module:lists @module:relations @module:calendar @wip
Feature: Calendar event from a shopping list

  A person can create a calendar event from a shopping list. The event and the
  list are linked, and each side shows the link. Removing the link from either
  side keeps the event and the list.

  Scenario: I create an event from a shopping list and see it linked on both sides
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Anna creates a calendar event from the list "Groceries" in the family calendar "Home"
    Then Anna sees the event "Groceries" in the links of the list "Groceries"
    And Anna sees the list "Groceries" in the links of the event "Groceries"

  Scenario: The event is created in the calendar I choose
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    When Anna creates a calendar event from the list "Groceries" in the family calendar "Home"
    Then the event "Groceries" appears in the family calendar "Home"

  Scenario: I remove the link from the list and the event stays in the calendar
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has created a calendar event from the list "Groceries" in the family calendar "Home"
    When Anna removes the link between the list "Groceries" and the event "Groceries" from the list
    Then Anna sees no event "Groceries" in the links of the list "Groceries"
    And the event "Groceries" appears in the family calendar "Home"

  Scenario: I remove the link from the event and the list stays
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" in the family "Home"
    And Anna has created a calendar event from the list "Groceries" in the family calendar "Home"
    When Anna removes the link between the list "Groceries" and the event "Groceries" from the event
    Then Anna sees no list "Groceries" in the links of the event "Groceries"
    And the list "Groceries" is still shown in the family "Home"

  Scenario: A person with view access to the list cannot create an event from it
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Anna has shared the list "Groceries" with Ben for viewing
    And Ben has a personal calendar "Ben's calendar"
    When Ben tries to create a calendar event from the list "Groceries" in the calendar "Ben's calendar"
    Then Ben is told he may not change the links of the list "Groceries"
    And no event "Groceries" appears in the calendar "Ben's calendar"

  Scenario: A calendar I cannot see is refused and no event appears
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    And Ben has a personal calendar "Ben's calendar"
    When Anna tries to create a calendar event from the list "Groceries" in the calendar "Ben's calendar"
    Then Anna is told the calendar was not found
    And no event "Groceries" appears in the calendar "Ben's calendar"
