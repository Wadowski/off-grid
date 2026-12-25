# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar
Feature: Meal plan calendar events

  Scenario: A planned meal creates one event in the person's Meal plan calendar
    Given a signed-in person
    And the person has the "Meal plan" calendar
    And the person has created the meal "Porridge"
    When the person plans the meal for "2026-03-01" as "breakfast"
    Then the person's "Meal plan" calendar has one event "Breakfast: Porridge" on "2026-03-01" at "08:00" for 30 minutes
    And the event links to the planned meal

  Scenario: Moving a planned meal to another food type renames its event and keeps its time
    Given a signed-in person
    And the person has the "Meal plan" calendar
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "breakfast"
    And the person's "Meal plan" calendar has one event "Breakfast: Porridge" on "2026-03-01" at "08:00" for 30 minutes
    When the person moves the planned meal to the food type "lunch"
    Then the person's "Meal plan" calendar has one event "Lunch: Porridge" on "2026-03-01" at "08:00" for 30 minutes

  Scenario: Removing a planned meal removes its event
    Given a signed-in person
    And the person has the "Meal plan" calendar
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    And the person's "Meal plan" calendar has one event "Lunch: Porridge" on "2026-03-01" at "13:00" for 45 minutes
    When the person removes the planned meal
    Then the person's "Meal plan" calendar has no events on "2026-03-01"

  Scenario: Another person's planned meal does not create events in this person's calendar
    Given a signed-in person
    And another signed-in person
    And the person has the "Meal plan" calendar
    And the other person has the "Meal plan" calendar
    And the person has created the meal "Porridge"
    When the person plans the meal for "2026-03-01" as "lunch"
    Then the person's "Meal plan" calendar has one event "Lunch: Porridge" on "2026-03-01" at "13:00" for 45 minutes
    And the other person's "Meal plan" calendar has no events on "2026-03-01"
