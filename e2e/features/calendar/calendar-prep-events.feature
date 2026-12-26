# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
Feature: Meal plan prep events

  Scenario: A prep step gets its own event before the meal
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    When the person plans the meal in 10 days as "dinner" at "18:00"
    Then the person's "Meal plan" calendar has the event "Thaw fish for dinner: Fish pie" at "16:00" on the day of the meal
    And the event "Thaw fish for dinner: Fish pie" reminds the person when it starts

  Scenario: The sleeping hours move the prep event and leave the meal where it was planned
    Given a signed-in person
    And the person has created the meal "Porridge" with the prep step "Soak oats" 2 hours ahead
    When the person plans the meal in 10 days as "breakfast" at "06:30"
    Then the person's "Meal plan" calendar has the event "Soak oats for breakfast: Porridge" at "21:45" on the day before the meal
    And the person's "Meal plan" calendar has the event "Breakfast: Porridge" at "06:30" on the day of the meal

  Scenario: A prep step that would fall in the sleeping hours moves to the evening before
    Given a signed-in person
    And the person has created the meal "Porridge" with the prep step "Soak oats" 4 hours ahead
    When the person plans the meal in 10 days as "breakfast" at "07:30"
    Then the person's "Meal plan" calendar has the event "Soak oats for breakfast: Porridge" at "21:45" on the day before the meal

  Scenario: A prep step that is already overdue asks the person to start now
    Given a signed-in person
    And the person has created the meal "Sourdough toast" with the prep step "Feed the starter" 14 days ahead
    When the person plans the meal in 2 days as "lunch" at "13:00"
    Then the person's "Meal plan" calendar has the event "Start now: Feed the starter for lunch: Sourdough toast"
    And the person gets a meal reminder in the meal planner group

  Scenario: Changing the meal time moves its prep event
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person changes the planned meal time to "19:00"
    Then the person's "Meal plan" calendar has the event "Thaw fish for dinner: Fish pie" at "17:00" on the day of the meal

  Scenario: Removing a planned meal removes its prep events
    Given a signed-in person
    And the person has created the meal "Fish pie" with the prep step "Thaw fish" 2 hours ahead
    And the person has planned the meal in 10 days as "dinner" at "18:00"
    When the person removes the planned meal
    Then the person's "Meal plan" calendar is empty

  Scenario: A meal logged in the past still gets its prep event and a notification
    Given a signed-in person
    And the person has created the meal "Porridge" with the prep step "Soak oats" 2 hours ahead
    When the person plans the meal for yesterday as "lunch" at "13:00"
    Then the person's "Meal plan" calendar has the event "Start now: Soak oats for lunch: Porridge" at "11:00" on the day of the meal
    And the person gets a meal reminder in the meal planner group
