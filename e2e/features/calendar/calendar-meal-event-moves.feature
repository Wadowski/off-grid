# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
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

  Scenario: A moved meal event keeps its time when the planned meal moves to another day
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has moved the event "Dinner: Fish pie" to "19:30"
    When the person moves the planned meal to the day 12 days from today
    Then the person's "Meal plan" calendar has the event "Thaw fish for dinner: Fish pie" at "16:00" on the day of the meal
    And the person's "Meal plan" calendar has the event "Dinner: Fish pie" at "19:30" 10 days from today

  Scenario: Renaming a meal event does not hold its time
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has renamed the event "Dinner: Fish pie" to "Family dinner"
    When the person changes the planned meal time to "19:00"
    Then the person's "Meal plan" calendar has the event "Dinner: Fish pie" at "19:00" on the day of the meal

  Scenario: A moved prep event keeps its time when the planned meal time changes
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    And the person has moved the event "Thaw fish for dinner: Fish pie" to "12:00"
    Then the person's "Meal plan" calendar has the event "Dinner: Fish pie" at "18:00" on the day of the meal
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

  Scenario: An event of the meal plan cannot be deleted by hand
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person tries to delete the event "Dinner: Fish pie"
    Then the person is told the calendar is managed by the system

  Scenario: An event cannot be added to the Meal plan calendar by hand
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person tries to add an event to the "Meal plan" calendar
    Then the person is told the calendar is managed by the system

  Scenario: An event of the meal plan cannot become an all-day event
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person tries to make the event "Dinner: Fish pie" an all-day event
    Then the person is told the event cannot be an all-day event

  @ui
  Scenario: The event details lead to the planned meal
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person opens the details of the event "Dinner: Fish pie"
    Then the details show the planned meal "Fish pie"
    And the person can open the planner on the day of the meal "Fish pie"
