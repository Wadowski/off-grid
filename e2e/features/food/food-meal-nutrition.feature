# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Food meal nutrition, allergens and diet types

  Scenario: A meal version shows nutrition scaled from its ingredients per serving
    Given a signed-in person
    And the person has the ingredient "Oats" with 350 kcal of energy per 100 g
    And the person has created the meal "Porridge" with the ingredients "80 g Oats" and 2 servings
    When the person opens the nutrition of version 1 of "Porridge"
    Then the energy per serving is 140 kcal

  Scenario: A nutrient missing from one ingredient makes its total partial
    Given a signed-in person
    And the person has the ingredient "Oats" with 350 kcal of energy per 100 g
    And the person has the ingredient "Honey" with no energy value
    And the person has created the meal "Honey porridge" with the ingredients "80 g Oats, 20 g Honey" and 1 servings
    When the person opens the nutrition of version 1 of "Honey porridge"
    Then the energy total is marked as partial

  Scenario: Allergens are the union of the ingredients' allergens
    Given a signed-in person
    And the person has the ingredient "Oats" with the allergen "gluten"
    And the person has the ingredient "Milk" with the allergen "milk"
    And the person has created the meal "Porridge" with the ingredients "80 g Oats, 200 g Milk" and 2 servings
    When the person opens the nutrition of version 1 of "Porridge"
    Then the allergens are "gluten" and "milk"

  Scenario: A meal is not shown as vegan when one ingredient is not vegan
    Given a signed-in person
    And the person has the ingredient "Oats" for the diet type "vegan"
    And the person has the ingredient "Milk" for the diet type "vegetarian"
    And the person has created the meal "Porridge" with the ingredients "80 g Oats, 200 g Milk" and 2 servings
    When the person opens the nutrition of version 1 of "Porridge"
    Then the meal is not shown as vegan

  Scenario: Correcting an ingredient updates the nutrition of versions that use it
    Given a signed-in person
    And the person has the ingredient "Oats" with 350 kcal of energy per 100 g
    And the person has created the meal "Porridge" with the ingredients "80 g Oats" and 2 servings
    When the person corrects "Oats" to 370 kcal of energy per 100 g
    And the person opens the nutrition of version 1 of "Porridge"
    Then the energy per serving is 148 kcal
