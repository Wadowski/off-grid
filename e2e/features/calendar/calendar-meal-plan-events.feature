# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:calendar @wip
Feature: Meal plan calendar events

  Scenario: A planned meal creates one event in the person's Meal plan calendar
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person plans the meal for "2026-03-01" as "breakfast"
    Then the person's "Meal plan" calendar has one event "Breakfast: Porridge" on "2026-03-01" at "08:00" for 30 minutes
    And the event links to the planned meal

  Scenario: Moving a planned meal to another food type updates its event
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "breakfast"
    When the person moves the planned meal to the food type "lunch"
    Then the person's "Meal plan" calendar has one event "Lunch: Porridge" on "2026-03-01" at "13:00" for 30 minutes

  Scenario: Removing a planned meal removes its event
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the person removes the planned meal
    Then the person's "Meal plan" calendar has no events on "2026-03-01"

  Scenario: The reconcile job restores a deleted meal event
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    And the person has deleted the event "Lunch: Porridge" from the "Meal plan" calendar
    When the nightly reconcile job runs
    Then the person's "Meal plan" calendar has one event "Lunch: Porridge" on "2026-03-01"

  Scenario: Another person's planned meal does not create events in this person's calendar
    Given a signed-in person "Anna"
    And a signed-in person "Ben"
    And "Ben" has created the meal "Porridge"
    When "Ben" plans the meal for "2026-03-01" as "lunch"
    Then "Anna"'s "Meal plan" calendar has no events on "2026-03-01"
