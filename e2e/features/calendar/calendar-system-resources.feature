# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @wip
Feature: System-managed calendars

  Some calendars are created automatically for a user because another
  module needs them. They sit in their own section, the user can hide
  and recolor them and move their events, but cannot delete or rename
  them or add events by hand.

  @ui
  Scenario: Anna sees a system-managed calendar in its own Automatic section, with the module that manages it
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    And I have a personal calendar named "Work" with the color "blue"
    When I open the calendar list
    Then I see the section "Automatic" containing "Meal plan"
    And I see the badge "Meal planner" on "Meal plan"
    And I see "Work" outside the "Automatic" section

  @ui
  Scenario: Anna cannot delete or rename a system-managed calendar
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    When I open the options for "Meal plan" in the calendar list
    Then the "Delete" and "Rename" actions are not offered

  Scenario: Anna cannot delete a system-managed calendar through the API
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    When I try to delete the calendar "Meal plan"
    Then the request is refused with the error code "CALENDAR_SYSTEM_RESOURCE_DELETE_FORBIDDEN"

  Scenario: Anna cannot rename a system-managed calendar through the API
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    When I try to rename the calendar "Meal plan" to "Dinners"
    Then the request is refused with the error code "CALENDAR_SYSTEM_RESOURCE_RENAME_FORBIDDEN"

  Scenario: Anna cannot add an event by hand to a system-managed calendar
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    When I try to add an event named "Pasta" to the calendar "Meal plan" on 2026-11-18 at 18:00
    Then the request is refused with the error code "CALENDAR_SYSTEM_RESOURCE_MANUAL_ITEM_FORBIDDEN"

  Scenario: Anna can hide, recolor and move events of a system-managed calendar
    Given I am a user with a family named "The Smiths"
    And the system calendar "Meal plan" managed by "Meal planner" exists for me
    And the event "Dinner" is in "Meal plan" on 2026-11-18 at 18:00
    When I hide the calendar "Meal plan"
    Then "Meal plan" is hidden in the calendar list
    When I change the color of "Meal plan" to "green"
    Then "Meal plan" shows the color "green"
    When I move the event "Dinner" to 19:00
    Then the event "Dinner" starts at 19:00
