# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meal planner screens

  The week view on a desktop shows seven days as columns and food types as rows.
  The day view on a phone shows one day's planned meals by food type. Both views
  add, move and remove a planned meal. A week is only a view: each day is its
  own plan.

  @ui @screen:meal-planner-week
  Scenario: A person opens the week view and sees the planned meals of the week
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"

  @ui
  Scenario: A person adds a meal to a day from the week view
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch"
    Then the week view shows "Planner oats" in the "lunch" row on "2026-03-03"

  @ui
  Scenario: A person removes a planned meal from the week view
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person removes the planned meal "Planner oats" from "2026-03-02"
    Then the week view does not show "Planner oats" on "2026-03-02"

  @ui @screen:meal-planner-day
  Scenario: A person opens the day view on a phone and sees the meals by food type
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows "Planner oats" under "breakfast"

  @ui
  Scenario: A person sees an empty state for a day with no planned meals
    Given a signed-in person
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view says there are no meals planned for this day

  @ui
  Scenario: A person moves to the next day in the day view
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-03" as "lunch"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person goes to the next day
    Then the day view shows "Planner oats" under "lunch"

  @ui
  Scenario: A person sees a warning when a prep step is already overdue
    Given a signed-in person
    And the person creates the meal "Bread" with the step "Proof the dough" labelled "Proof dough" starting 120 minutes before the meal
    When the person plans the meal for "2026-03-02" as "breakfast" at "07:00"
    And the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows a warning that a prep step is overdue for "Bread"
