# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Meal planner screens

  The week view on a desktop shows seven days as columns and food types as rows.
  The day view on a phone shows one day's planned meals by food type. Both views
  add, move and remove a planned meal. A week is only a view: each day is its
  own plan.

  @wip @ui @screen:meal-planner-week
  Scenario: A person opens the week view and sees the planned meals of the week
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"

  @wip @ui
  Scenario: A person adds a meal to an empty slot of the week view
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch"
    Then the week view shows "Planner oats" in the "lunch" row on "2026-03-03"

  @wip @ui
  Scenario: A person adds a meal with a day, a time and servings
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" for "2026-03-04" as "dinner" at "19:30" for 3 servings
    Then the week view shows "Planner oats" in the "dinner" row on "2026-03-04"
    And "Planner oats" is planned on "2026-03-04" at "19:30" for 3 servings

  @wip @ui @screen:meal-planner-add
  Scenario: A person chooses a meal to add
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts to add "Planner oats" to "2026-03-03" as "snack"
    Then the meal "Planner oats" is ready to be added

  @wip @ui @screen:meal-planner-move
  Scenario: A person chooses where to move a planned meal
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts to move "Planner oats" from "2026-03-02" to "2026-03-05"
    Then the move can be saved

  @wip @ui
  Scenario: A person moves a planned meal to another day and food type
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person moves "Planner oats" from "2026-03-02" to "2026-03-05" as "dinner"
    Then the week view shows "Planner oats" in the "dinner" row on "2026-03-05"
    And the week view does not show "Planner oats" on "2026-03-02"

  @wip @ui
  Scenario: A person removes a planned meal from the week view
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person removes the planned meal "Planner oats" from "2026-03-02"
    Then the week view does not show "Planner oats" on "2026-03-02"

  @wip @ui
  Scenario: A person sees the calories of a day
    Given a signed-in person
    And the person has the ingredient "Planner flakes" with 400 kcal of energy per 100 g
    And the person has created the meal "Planner muesli" with the ingredients "100 g Planner flakes" and 1 servings
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the day "2026-03-02" shows a total of "400 kcal"

  @wip @ui
  Scenario: A person looks at the next week
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-09" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person goes to the next week
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-09"

  @wip @ui @screen:meal-planner-day
  Scenario: A person opens the day view on a phone and sees the meals by food type
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows "Planner oats" under "breakfast"

  @wip @ui
  Scenario: A person sees an empty day
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view says the day has no meals and offers to add a breakfast

  @wip @ui
  Scenario: A person chooses another day of the week
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-03" as "lunch"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person chooses the day "2026-03-03"
    Then the day view shows "Planner oats" under "lunch"

  @wip @ui @screen:meal-planner-actions
  Scenario: A person opens the actions of a planned meal on a phone
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person opens the actions of "Planner oats"
    Then the actions to view, move and remove the meal are offered

  @wip @ui
  Scenario: A person opens a planned meal from its actions
    Given a signed-in person
    And the person has created the meal "Planner oats"
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person views the planned meal "Planner oats"
    Then the details of the meal "Planner oats" open

  @wip @ui
  Scenario: A person sees a warning when a prep step is already overdue
    Given a signed-in person
    And the person creates the meal "Bread" with the step "Proof the dough" labelled "Proof dough" starting 120 minutes before the meal
    When the person plans the meal for "2026-03-02" as "breakfast" at "07:00"
    And the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows a warning that a prep step is overdue for "Bread"

  @wip @ui @screen:meal-planner-no-meals
  Scenario: A person with no meals is offered to create one
    Given a signed-in person
    And there are no meals yet
    When the person opens the meal planner with nothing planned in the week of "2026-03-02"
    Then the planner offers to create a meal

  @wip @ui @a11y
  Scenario: A person adds, moves and removes a meal using only the keyboard
    Given a signed-in person
    And the person has created the meal "Planner oats"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch" using only the keyboard
    And the person moves "Planner oats" from "2026-03-03" to "2026-03-04" using only the keyboard
    And the person removes "Planner oats" from "2026-03-04" using only the keyboard
    Then the week view does not show "Planner oats" on "2026-03-04"
