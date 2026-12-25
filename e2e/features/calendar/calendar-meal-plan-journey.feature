# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
Feature: From planned meal to calendar

  Scenario: A planned meal with a long soak creates the meal and the prep events
    Given a signed-in person
    And the person has created the ingredient "Chickpeas"
    And the person has created the meal "Hummus" from their ingredients with the prep step "Soak chickpeas" 4 hours ahead
    When the person plans the meal in 10 days as "breakfast" at "07:30"
    Then the person's "Meal plan" calendar has the event "Breakfast: Hummus" at "07:30" on the day of the meal
    And the person's "Meal plan" calendar has the event "Soak chickpeas for breakfast: Hummus" at "21:45" on the day before the meal

  Scenario: Removing a planned meal removes the meal and the prep events
    Given a signed-in person
    And the person has created the ingredient "Chickpeas"
    And the person has created the meal "Hummus" from their ingredients with the prep step "Soak chickpeas" 4 hours ahead
    And the person has planned the meal in 10 days as "breakfast" at "07:30"
    And the person's "Meal plan" calendar has the event "Breakfast: Hummus" at "07:30" on the day of the meal
    When the person removes the planned meal
    Then the person's "Meal plan" calendar is empty

  Scenario: Changing the plan time updates the meal event and a moved event keeps its time
    Given a signed-in person
    And the person has created the ingredient "Chickpeas"
    And the person has created the meal "Hummus" from their ingredients with the prep step "Soak chickpeas" 4 hours ahead
    And the person has planned the meal in 10 days as "breakfast" at "07:30"
    And the person has moved the event "Soak chickpeas for breakfast: Hummus" to "20:00"
    When the person changes the planned meal time to "08:30"
    Then the person's "Meal plan" calendar has the event "Breakfast: Hummus" at "08:30" on the day of the meal
    And the person's "Meal plan" calendar has the event "Soak chickpeas for breakfast: Hummus" at "20:00" on the day before the meal

  Scenario: The Meal plan calendar cannot be renamed
    Given a signed-in person
    When the person tries to rename the "Meal plan" calendar to "Food"
    Then the person is told the calendar is managed by the system
    And the person still has the "Meal plan" calendar

  Scenario: The Meal plan calendar cannot be deleted
    Given a signed-in person
    When the person tries to delete the "Meal plan" calendar
    Then the person is told the calendar is managed by the system
    And the person still has the "Meal plan" calendar
