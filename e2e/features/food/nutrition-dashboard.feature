# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Nutrition totals of a family member

  A family sees what each member eats in a day and in a week. The totals come
  from the meals planned for that member and the servings the member eats.

  Background:
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And the person has the ingredient "Oats" with 350 kcal of energy per 100 g
    And the person has created the meal "Porridge" with the ingredients "80 g Oats" and 1 servings

  Scenario: Two members with different servings of one family meal have different daily totals
    Given the person plans the meal for the family on "2026-03-02" as "dinner" with 2 servings for the other person
    And the person plans the meal for the family on "2026-03-02" as "lunch"
    When the person opens the nutrition of each member from "2026-03-02" to "2026-03-02"
    Then the person has 280 kcal on "2026-03-02"
    And the other person has 840 kcal on "2026-03-02"

  Scenario: Two members with different servings have different weekly totals
    Given the person plans the meal for the family on "2026-03-02" as "dinner" with 2 servings for the other person
    And the person plans the meal for the family on "2026-03-05" as "dinner"
    When the person opens the nutrition of each member from "2026-03-02" to "2026-03-08"
    Then the person has 280 kcal in total
    And the other person has 840 kcal in total
    And the other person averages 420 kcal over 2 days with meals

  Scenario: A meal with a missing value marks the total partial
    Given the person has the ingredient "Honey" with no energy value
    And the person has created the meal "Honey porridge" with the ingredients "80 g Oats, 20 g Honey" and 1 servings
    And the person has the ingredient "Grain" with every macro value per 100 g
    And the person has created the meal "Grain bowl" with the ingredients "100 g Grain" and 1 servings
    And the person has planned the family meal "Honey porridge" for "2026-03-02" as "breakfast"
    And the person has planned the family meal "Grain bowl" for "2026-03-02" as "lunch"
    When the person opens the nutrition of each member from "2026-03-02" to "2026-03-02"
    Then the energy total of the person is partial because of "Honey porridge"

  Scenario: A meal not assigned to a member is not counted for them
    Given the person plans the meal for the family on "2026-03-02" as "dinner" for the other person
    When the person opens the nutrition of each member from "2026-03-02" to "2026-03-02"
    Then the person has no meals
    And the other person has 280 kcal in total

  Scenario: Another member's personal meal is not counted
    Given the person has planned the meal for "2026-03-02" as "breakfast"
    When the other person opens the nutrition of the person from "2026-03-02" to "2026-03-02"
    Then the answer has no meals

  Scenario: A person outside the family cannot read a member's totals
    Given the other person has left the family
    And the other person has a family of their own
    When the other person, from their own family, asks for the nutrition of the person from "2026-03-02" to "2026-03-02"
    Then it is refused with "NOT_FOUND"
