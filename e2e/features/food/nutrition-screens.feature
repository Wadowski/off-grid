# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Nutrition screens

  The meal planner shows the nutrition totals of a family member for a day or a
  week.

  Background:
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And the person has the ingredient "Oats" with 350 kcal of energy per 100 g
    And the person has the ingredient "Honey" with no energy value
    And the person has created the meal "Honey porridge" with the ingredients "80 g Oats, 20 g Honey" and 1 servings
    And the person has created the meal "Porridge" with the ingredients "100 g Oats" and 1 servings

  @wip @ui @screen:nutrition-week @a11y
  Scenario: A person sees the week totals
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the nutrition screen shows "350 kcal"

  @wip @ui
  Scenario: A person looks at another member's totals
    Given the person plans the meal for the family on "2026-03-02" as "breakfast" with 2 servings for the other person
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person chooses the other member
    Then the nutrition screen shows "700 kcal"

  @wip @ui @screen:nutrition-day @a11y
  Scenario: A person opens a day from the chart
    Given the person plans the meal for the family on "2026-03-03" as "lunch"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person opens the day "2026-03-03" from the chart
    Then the day lists the meal "Porridge" with "350 kcal"

  @wip @ui
  Scenario: A person hides the micronutrients
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person hides the micronutrients
    Then the micronutrient table is not shown

  @wip @ui
  Scenario: A person sees that a total is partial
    Given the person has planned the family meal "Honey porridge" for "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the energy total is shown as partial because of "Honey porridge"

  @wip @ui @screen:nutrition-phone-week @a11y
  Scenario: A person sees the week totals on a phone
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a phone
    Then the nutrition screen shows "350 kcal"

  @wip @ui
  Scenario: A person opens the nutrition from the planner
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the meal planner for the week of "2026-03-02" on a desktop
    And the person switches to the nutrition view
    Then the nutrition screen shows "350 kcal"
