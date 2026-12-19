# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food @wip
Feature: Food ingredients

  Scenario: A person creates an ingredient with a category, unit and nutrients
    Given a signed-in person
    When the person creates the ingredient "Oats" in the category "grains" measured in "g" with protein 13.5
    Then the ingredient is created as version 1 by the person
    And the ingredient has protein 13.5

  Scenario: A nutrient that was left out stays absent
    Given a signed-in person
    When the person creates the ingredient "Oats" in the category "grains" measured in "g" with protein 13.5
    Then the ingredient has no value for "fat"

  Scenario: A nutrient that was sent as zero is kept as zero
    Given a signed-in person
    When the person creates the ingredient "Oats" in the category "grains" measured in "g" with fat 0
    Then the ingredient has fat 0

  Scenario: Another person sees an ingredient
    Given a signed-in person
    And another signed-in person
    And the person has created the ingredient "Oats"
    When the other person opens the ingredient
    Then the ingredient is shown as "Oats"

  Scenario: The creator renames an ingredient and changes its nutrients
    Given a signed-in person
    And the person has created the ingredient "Oats"
    When the person renames the ingredient to "Rolled oats" with protein 12
    Then the ingredient is shown as "Rolled oats" at version 2
    And the ingredient has protein 12

  Scenario: Another person cannot edit an ingredient
    Given a signed-in person
    And another signed-in person
    And the person has created the ingredient "Oats"
    When the other person renames the ingredient to "Mine" with protein 1
    Then it is refused with "FORBIDDEN"

  Scenario: Another person cannot archive an ingredient
    Given a signed-in person
    And another signed-in person
    And the person has created the ingredient "Oats"
    When the other person archives the ingredient
    Then it is refused with "FORBIDDEN"

  Scenario: An edit with an old version is refused
    Given a signed-in person
    And the person has created the ingredient "Oats"
    And the person has renamed the ingredient to "Rolled oats" with protein 12
    When the person renames the ingredient to "Steel-cut oats" using the first version
    Then it is refused with "VERSION_CONFLICT"

  Scenario: An archived ingredient leaves the search but can still be opened
    Given a signed-in person
    And another signed-in person
    And the person has created the ingredient "Oats"
    When the person archives the ingredient
    Then searching for "Oats" finds no ingredient
    And searching for "Oats" with archived ingredients finds "Oats"
    When the other person opens the ingredient
    Then the ingredient is shown as "Oats"

  Scenario: Searching by name ignores case
    Given a signed-in person
    And the person has created the ingredient "Rolled oats"
    And the person has created the ingredient "Rice"
    Then searching for "OAT" finds "Rolled oats"

  Scenario: Searching by a Polish name finds the ingredient
    Given a signed-in person
    And the person has created the ingredient "Oats" named "Płatki owsiane" in Polish
    Then searching for "owsiane" in "pl" finds "Płatki owsiane"

  Scenario: Searching by category
    Given a signed-in person
    And the person has created the ingredient "Oats" in the category "grains"
    And the person has created the ingredient "Apple" in the category "fruit"
    Then searching in the category "fruit" finds "Apple"

  Scenario: Searching by allergen
    Given a signed-in person
    And the person has created the ingredient "Oats" with the allergen "gluten"
    And the person has created the ingredient "Apple"
    Then searching for the allergen "gluten" finds "Oats"

  Scenario: Searching by diet type
    Given a signed-in person
    And the person has created the ingredient "Oats" for the diet type "vegan"
    And the person has created the ingredient "Salmon" in the category "fish"
    Then searching for the diet type "vegan" finds "Oats"

  Scenario: An unknown category is refused
    Given a signed-in person
    When the person creates the ingredient "Oats" in the category "unobtainium" measured in "g" with protein 13.5
    Then it is refused with "VALIDATION_FAILED"

  Scenario: A request without a session cannot create an ingredient
    When a request without a session creates an ingredient
    Then it is refused with "UNAUTHENTICATED"
