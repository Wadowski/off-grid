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
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"

  @ui
  Scenario: A person adds a meal to an empty slot of the week view
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch"
    Then the week view shows "Planner oats" in the "lunch" row on "2026-03-03"

  @ui
  Scenario: A person adds a meal with a day, a time and servings
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" for "2026-03-04" as "dinner" at "19:30" for 3 servings
    Then the week view shows "Planner oats" in the "dinner" row on "2026-03-04"
    And "Planner oats" is planned on "2026-03-04" at "19:30" for 3 servings

  @ui @screen:meal-planner-add
  Scenario: A person chooses a meal to add
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts to add "Planner oats" to "2026-03-03" as "snack"
    Then the meal "Planner oats" is ready to be added

  @ui @screen:meal-planner-move
  Scenario: A person chooses where to move a planned meal
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts to move "Planner oats" from "2026-03-02" to "2026-03-05"
    Then the move can be saved

  @ui
  Scenario: A person moves a planned meal to another day and food type
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person moves "Planner oats" from "2026-03-02" to "2026-03-05" as "dinner"
    Then the week view shows "Planner oats" in the "dinner" row on "2026-03-05"
    And the week view does not show "Planner oats" on "2026-03-02"

  @ui
  Scenario: A person removes a planned meal from the week view
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person removes the planned meal "Planner oats" from "2026-03-02"
    Then the week view does not show "Planner oats" on "2026-03-02"

  @ui
  Scenario: A person sees the calories of a day
    Given a signed-in person
    And the person has the ingredient "Planner flakes" with 400 kcal of energy per 100 g
    And the person has created the meal "Planner muesli" with the ingredients "100 g Planner flakes" and 1 servings
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the day "2026-03-02" shows a total of "400 kcal"

  @ui
  Scenario: A person looks at the next week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-09" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person goes to the next week
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-09"

  @ui @screen:meal-planner-day
  Scenario: A person opens the day view on a phone and sees the meals by food type
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows "Planner oats" under "breakfast"

  @ui
  Scenario: A person sees an empty day
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the day view says the day has no meals and offers to add a breakfast

  @ui
  Scenario: A person chooses another day of the week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-03" as "lunch"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person chooses the day "2026-03-03"
    Then the day view shows "Planner oats" under "lunch"

  @ui @screen:meal-planner-actions
  Scenario: A person opens the actions of a planned meal on a phone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person opens the actions of "Planner oats"
    Then the actions to view, move and remove the meal are offered

  @ui
  Scenario: A person opens a planned meal from its actions
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person views the planned meal "Planner oats"
    Then the details of the meal "Planner oats" open

  @ui
  Scenario: A person sees a warning when a prep step is already overdue
    Given a signed-in person
    And the person creates the meal "Bread" with the step "Proof the dough" labelled "Proof dough" starting 120 minutes before the meal
    When the person plans the meal for "2026-03-02" as "breakfast" at "07:00"
    And the person opens the meal planner for "2026-03-02" on a phone
    Then the day view shows a warning that a prep step is overdue for "Bread"

  @ui @screen:meal-planner-no-meals
  Scenario: A person with no meals is offered to create one
    Given a signed-in person
    And there are no meals yet
    When the person opens the meal planner showing the week of "2026-03-02"
    Then the planner offers to create a meal

  @ui
  Scenario: A person adds a second meal to a filled slot of the week view
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And there is a meal "Planner soup" to find
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner soup" to "2026-03-02" as "breakfast"
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"
    And the week view shows "Planner soup" in the "breakfast" row on "2026-03-02"

  @ui
  Scenario: A person adds a second meal to a filled slot on a phone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And there is a meal "Planner soup" to find
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person adds "Planner soup" to "2026-03-02" as "breakfast"
    Then the day view shows "Planner oats" under "breakfast"
    And the day view shows "Planner soup" under "breakfast"

  @ui
  Scenario: A person adds a meal to an empty slot on a phone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person adds "Planner oats" to "2026-03-02" as "lunch"
    Then the day view shows "Planner oats" under "lunch"

  @ui
  Scenario: A person moves a planned meal from the day view
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person moves "Planner oats" from "2026-03-02" to "2026-03-05" as "dinner"
    And the person chooses the day "2026-03-05"
    Then the day view shows "Planner oats" under "dinner"

  @ui
  Scenario: A person removes a planned meal from the day view
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person removes the planned meal "Planner oats" from "2026-03-02"
    Then the day view says the day has no meals and offers to add a breakfast

  @ui
  Scenario: A person cannot save a move that changes nothing
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person opens the move of "Planner oats" on "2026-03-02"
    Then the move cannot be saved

  @ui
  Scenario: A person moves a planned meal to a date outside the week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person moves "Planner oats" from "2026-03-02" to the other date "2026-03-12"
    And the person goes to the next week
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-12"

  @ui
  Scenario: A person looks at the previous week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-02-23" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person goes to the previous week
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-02-23"

  @ui
  Scenario: A person returns to the current week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for today as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person returns to today
    Then the week view shows "Planner oats" in the "breakfast" row today

  @ui
  Scenario: A person sees which day is today and when each row starts
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for this week on a desktop
    Then today is marked in the week view
    And the week view rows start at "08:00", "13:00", "18:00" and "16:00"

  @ui
  Scenario: A person sees that a planned meal has a newer version
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And the person has published a new version titled "Planner oats, improved"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the planned meal on "2026-03-02" is marked as having a newer version

  @ui
  Scenario: A person waits for the planned meals to load
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the planned meals are slow to load
    When the person opens the meal planner showing the week of "2026-03-02"
    Then the planner shows that it is loading

  @ui
  Scenario: A person tries again when the planned meals cannot be loaded
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And the planned meals cannot be loaded
    When the person opens the meal planner showing the week of "2026-03-02"
    And the person tries again once the planned meals can be loaded
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"

  @ui @a11y
  Scenario: A person adds a meal using only the keyboard
    Given a signed-in person
    And there is a meal "Planner oats" to find
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch" using only the keyboard
    Then the week view shows "Planner oats" in the "lunch" row on "2026-03-03"

  @ui @a11y
  Scenario: A person moves a meal using only the keyboard
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-03" as "lunch"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person moves "Planner oats" from "2026-03-03" to "2026-03-04" using only the keyboard
    Then the week view shows "Planner oats" in the "lunch" row on "2026-03-04"

  @ui @a11y
  Scenario: A person removes a meal using only the keyboard
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-04" as "lunch"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person removes the planned meal "Planner oats" from "2026-03-04" using only the keyboard
    Then the week view does not show "Planner oats" on "2026-03-04"

  @ui
  Scenario: A person switches between their own plan, the family plan and both
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And there is a meal "Planner soup" to find
    And another signed-in person
    And the two people are in one family
    And the person has planned the family meal for "2026-03-02" as "dinner"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"
    And the week view shows "Planner soup" in the "dinner" row on "2026-03-02"
    When the person shows the "Mine" plans
    Then the week view shows "Planner oats" in the "breakfast" row on "2026-03-02"
    And the week view does not show "Planner soup" on "2026-03-02"
    When the person shows the "Family" plans
    Then the week view shows "Planner soup" in the "dinner" row on "2026-03-02"
    And the week view does not show "Planner oats" on "2026-03-02"

  @ui @screen:meal-planner-family-week
  Scenario: A person sees who eats each meal of the week
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And another signed-in person
    And the two people are in one family
    And the person has planned the family meal for "2026-03-02" as "dinner"
    And the person has planned the family meal for "2026-03-03" as "lunch" for the other person only
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the meal on "2026-03-02" at "breakfast" is marked "Only you"
    And the meal on "2026-03-02" at "dinner" is marked "Everyone"
    And the meal on "2026-03-03" at "lunch" shows that the other person eats it

  @ui
  Scenario: A person sees who eats each meal of a day on a phone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And the person has planned the meal for "2026-03-02" as "breakfast"
    And another signed-in person
    And the two people are in one family
    And the person has planned the family meal for "2026-03-02" as "dinner"
    When the person opens the meal planner for "2026-03-02" on a phone
    Then the meal on "2026-03-02" at "breakfast" is marked "Only you"
    And the meal on "2026-03-02" at "dinner" is marked "Everyone"

  @ui @screen:meal-planner-family-assign
  Scenario: A person chooses who eats a family meal
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "dinner"
    And the person chooses the other person to eat 0.5 servings
    Then the family meal is ready to be added

  @ui
  Scenario: A person plans a family meal for two members with their own servings
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "dinner"
    And the person chooses themselves to eat 2 servings
    And the person chooses the other person to eat 0.5 servings
    And the person adds the family meal
    Then the meal on "2026-03-03" at "dinner" shows that the other person eats it
    And the family meal on "2026-03-03" gives the person 2 and the other person 0.5 servings

  @ui
  Scenario: A person cannot give a family member zero servings
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "dinner"
    And the person chooses the other person to eat 0 servings
    Then the planner asks for servings above zero
    And the family meal cannot be added

  @ui
  Scenario: A person cannot plan a family meal while the members cannot be loaded
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    And the family members cannot be loaded
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "dinner"
    Then the planner says the family members could not be loaded
    And the family meal cannot be added

  @ui
  Scenario: A family meal with no one chosen is for everyone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "lunch"
    And the person adds the family meal
    Then the meal on "2026-03-03" at "lunch" is marked "Everyone"

  @ui
  Scenario: A person sees day totals of only the family meals they eat
    Given a signed-in person
    And the person has the ingredient "Planner flakes" with 400 kcal of energy per 100 g
    And the person has created the meal "Planner muesli" with the ingredients "100 g Planner flakes" and 1 servings
    And another signed-in person
    And the two people are in one family
    And the person has planned the family meal for "2026-03-02" as "dinner"
    And the person has planned the family meal for "2026-03-02" as "lunch" for the other person only
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    Then the day "2026-03-02" shows a total of "400 kcal"

  @ui @screen:meal-planner-family-read-only
  Scenario: A person who may only view sees the family plan without changing it
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in a family run by the other person
    And the person has planned the family meal for "2026-03-02" as "dinner"
    And the other person lets the person only view the family plan
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person shows the "Family" plans
    Then the planner says the family plan can only be viewed
    And no meal can be added to the week
    And the only action offered for "Planner oats" on "2026-03-02" is to view it

  @ui
  Scenario: A person who may only view sees the family plan on a phone
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in a family run by the other person
    And the person has planned the family meal for "2026-03-02" as "dinner"
    And the other person lets the person only view the family plan
    When the person opens the meal planner for "2026-03-02" on a phone
    And the person shows the "Family" plans
    Then the planner says the family plan can only be viewed
    And the day view shows "Planner oats" under "dinner"
    And the day view offers no meal to add

  @ui
  Scenario: A person who may only view the family plan still plans for themselves
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in a family run by the other person
    And the other person lets the person only view the family plan
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person adds "Planner oats" to "2026-03-03" as "lunch"
    Then the meal on "2026-03-03" at "lunch" is marked "Only you"

  @ui @a11y
  Scenario: A person plans a family meal using only the keyboard
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person plans "Planner oats" for the other person on "2026-03-03" as "dinner" using only the keyboard
    Then the meal on "2026-03-03" at "dinner" shows that the other person eats it

  @ui @a11y
  Scenario: The assignee picker has no serious accessibility violations
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in one family
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person starts a family meal "Planner oats" on "2026-03-03" as "dinner"
    And the person chooses the other person to eat 0.5 servings
    Then the family planner has no serious accessibility violations

  @ui @a11y
  Scenario: The read-only family plan has no serious accessibility violations
    Given a signed-in person
    And there is a meal "Planner oats" to find
    And another signed-in person
    And the two people are in a family run by the other person
    And the person has planned the family meal for "2026-03-02" as "dinner"
    And the other person lets the person only view the family plan
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person shows the "Family" plans
    Then the planner says the family plan can only be viewed
    And the family planner has no serious accessibility violations
