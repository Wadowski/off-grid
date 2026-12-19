# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food @wip
Feature: Food reference data

  Scenario: A signed-in person reads the seeded nutrients
    Given a signed-in person
    When the person asks for the nutrients in "en"
    Then the nutrients include "energy", "protein" and "vitamin_d"
    And "protein" is a macro nutrient measured in "g"

  Scenario: A signed-in person reads the 14 EU allergens in Polish
    Given a signed-in person
    When the person asks for the allergens in "pl"
    Then there are 14 allergens
    And the allergen "milk" is named "Mleko"

  Scenario: A signed-in person reads the seeded diet types
    Given a signed-in person
    When the person asks for the diet types in "en"
    Then the diet types include "vegan", "vegetarian" and "gluten_free"

  Scenario: A signed-in person reads the seeded ingredient categories
    Given a signed-in person
    When the person asks for the ingredient categories in "en"
    Then the ingredient categories include "vegetables", "spices" and "oils"

  Scenario: A category added by one person is visible to every person on the server
    Given a signed-in person
    And another signed-in person
    When the first person adds the ingredient category "Nuts and seeds"
    Then the category is created
    When the second person asks for the ingredient categories in "en"
    Then the ingredient categories include "Nuts and seeds"

  Scenario: Adding a category that already exists is refused
    Given a signed-in person
    When the person adds the ingredient category "Vegetables"
    Then it is refused with "CONFLICT"

  Scenario: A request without a session cannot read the reference data
    When a request without a session asks for the allergens in "en"
    Then it is refused with "UNAUTHENTICATED"
