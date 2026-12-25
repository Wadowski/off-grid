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

  @ui @screen:nutrition-week @a11y
  Scenario: A person sees the week totals
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the nutrition screen shows "350 kcal"
    And the page has no blocking accessibility violations

  @ui
  Scenario: A person looks at another member's totals
    Given the person plans the meal for the family on "2026-03-02" as "breakfast" with 2 servings for the other person
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person chooses the other member
    Then the nutrition screen shows "700 kcal"

  @ui @screen:nutrition-day @a11y
  Scenario: A person opens a day from the chart
    Given the person plans the meal for the family on "2026-03-03" as "lunch"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person opens the day "2026-03-03" from the chart
    Then the day lists the meal "Porridge" with "350 kcal"
    And the page has no blocking accessibility violations

  @ui
  Scenario: A person hides the micronutrients
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the micronutrient table is shown
    When the person hides the micronutrients
    Then the micronutrient table is not shown

  @ui @screen:nutrition-partial
  Scenario: A person sees that a total is partial
    Given the person has the ingredient "Grain" with every macro value per 100 g
    And the person has created the meal "Grain bowl" with the ingredients "100 g Grain" and 1 servings
    And the person has planned the family meal "Honey porridge" for "2026-03-02" as "breakfast"
    And the person has planned the family meal "Grain bowl" for "2026-03-02" as "lunch"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the energy total is shown as partial because of "Honey porridge"
    And the partial banner does not name the meal "Grain bowl"

  @ui @screen:nutrition-phone-week @a11y
  Scenario: A person sees the week totals on a phone
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a phone
    Then the nutrition screen shows "350 kcal"
    And the page has no blocking accessibility violations

  @ui
  Scenario: A person opens the nutrition from the planner
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the planner of the week of "2026-03-02" on a desktop
    And the person switches to the nutrition view
    Then the nutrition screen shows "350 kcal"

  @ui @screen:nutrition-tags
  Scenario: A person sees the allergens and diet types of the planned meals
    Given the person has the ingredient "Milk" with the allergen "milk"
    And the person has the ingredient "Tofu" for the diet type "vegan"
    And the person has created the meal "Milk drink" with the ingredients "100 g Milk" and 1 servings
    And the person has created the meal "Tofu bowl" with the ingredients "100 g Tofu" and 1 servings
    And the person has planned the family meal "Milk drink" for "2026-03-02" as "breakfast"
    And the person has planned the family meal "Tofu bowl" for "2026-03-02" as "lunch"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the allergens of the plan include "Milk"
    And the diet type "Vegan" fits 1 of 2 meals

  @ui
  Scenario: A total without any value is shown as unknown
    Given the person has created the meal "Honey spoon" with the ingredients "100 g Honey" and 1 servings
    And the person has planned the family meal "Honey spoon" for "2026-03-02" as "snack"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the nutrition screen shows "—"

  @ui @screen:nutrition-empty @a11y
  Scenario: A person opens a week without meals
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    Then the screen says no meals are planned
    And the page has no blocking accessibility violations

  @ui
  Scenario: A person moves between weeks
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person goes to the next week of the nutrition
    Then the screen says no meals are planned
    When the person goes to the previous week of the nutrition
    Then the nutrition screen shows "350 kcal"

  @ui
  Scenario: A person returns to today
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person returns to today in the nutrition
    Then the nutrition of today is shown

  @ui
  Scenario: A person switches between the day and the week
    Given the person plans the meal for the family on "2026-03-02" as "breakfast"
    When the person opens the nutrition of the week of "2026-03-02" on a desktop
    And the person switches to the day totals
    Then the totals are those of "Monday"
    When the person goes to the next day of the nutrition
    Then the screen says no meals are planned
    When the person switches to the week totals
    Then the nutrition screen shows "350 kcal"
