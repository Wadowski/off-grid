# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Food meal nutrition, allergens and diet types

  Scenario: A meal version shows nutrition scaled from its ingredients per serving
    Given a signed-in person
    And the person has an ingredient "Oats" with 350 kcal per 100 g
    And the person has created the meal "Porridge" with 80 g of "Oats" and 2 servings
    When the person opens the nutrition of version 1 of "Porridge"
    Then the energy per serving is 140 kcal

  Scenario: A nutrient missing from one ingredient makes its total partial
    Given a signed-in person
    And the person has an ingredient "Oats" with 350 kcal per 100 g
    And the person has an ingredient "Honey" with no energy value
    And the person has created the meal "Honey porridge" with 80 g of "Oats" and 20 g of "Honey"
    When the person opens the nutrition of version 1 of "Honey porridge"
    Then the energy total is marked as partial

  Scenario: Allergens are the union of the ingredients' allergens
    Given a signed-in person
    And the person has an ingredient "Oats" with the allergen "gluten"
    And the person has an ingredient "Milk" with the allergen "milk"
    And the person has created the meal "Porridge" with 80 g of "Oats" and 200 ml of "Milk"
    When the person opens the nutrition of version 1 of "Porridge"
    Then the allergens are "gluten" and "milk"

  Scenario: A meal is vegan only when every ingredient is vegan
    Given a signed-in person
    And the person has an ingredient "Oats" that is vegan
    And the person has an ingredient "Milk" that is not vegan
    And the person has created the meal "Porridge" with 80 g of "Oats" and 200 ml of "Milk"
    When the person opens the nutrition of version 1 of "Porridge"
    Then the meal is not shown as vegan

  Scenario: Correcting an ingredient updates the nutrition of versions that use it
    Given a signed-in person
    And the person has an ingredient "Oats" with 350 kcal per 100 g
    And the person has created the meal "Porridge" with 80 g of "Oats" and 2 servings
    When the person corrects "Oats" to 370 kcal per 100 g
    And the person opens the nutrition of version 1 of "Porridge"
    Then the energy per serving is 148 kcal
