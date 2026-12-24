# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @wip
Feature: Moving meal and prep events

  Scenario: Moving a meal event leaves the meal plan and the prep event unchanged
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person moves the event "Dinner: Fish pie" to "19:30"
    Then the planned meal is still at "18:00" on its day
    And the person's "Meal plan" calendar has the event "Thaw fish for dinner: Fish pie" at "16:00" on the day of the meal
    And the person's "Meal plan" calendar has the event "Dinner: Fish pie" at "19:30" on the day of the meal

  Scenario: A moved meal event keeps its time when the planned meal changes
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has moved the event "Dinner: Fish pie" to "19:30"
    When the person moves the planned meal to the food type "lunch"
    Then the person's "Meal plan" calendar has the event "Lunch: Fish pie" at "19:30" on the day of the meal

  Scenario: A moved prep event keeps its time when the planned meal time changes
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has moved the event "Thaw fish for dinner: Fish pie" to "12:00"
    When the person changes the planned meal time to "19:00"
    Then the person's "Meal plan" calendar has the event "Dinner: Fish pie" at "19:00" on the day of the meal
    And the person's "Meal plan" calendar has the event "Thaw fish for dinner: Fish pie" at "12:00" on the day of the meal

  Scenario: Removing a planned meal removes its moved events
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has moved the event "Dinner: Fish pie" to "19:30"
    And the person has moved the event "Thaw fish for dinner: Fish pie" to "12:00"
    When the person removes the planned meal
    Then the person's "Meal plan" calendar is empty

  Scenario: The events of the meal plan cannot be deleted or added to by hand
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person tries to delete the event "Dinner: Fish pie"
    Then the person is told the calendar is managed by the system
    When the person tries to add an event to the "Meal plan" calendar
    Then the person is told the calendar is managed by the system

  @ui
  Scenario: The event details lead to the planned meal
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person opens the details of the event "Dinner: Fish pie"
    Then the details show the planned meal "Fish pie"
    And the person can open the planner on the day of the meal
