# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food @wip
Feature: Food meal types

  Scenario: A person sees the starter meal types
    Given a signed-in person
    Then the meal types include "Pasta"

  Scenario: A person adds a meal type
    Given a signed-in person
    When the person adds the meal type "Tapas"
    Then the meal types include "Tapas"

  Scenario: Adding a meal type that already exists is refused
    Given a signed-in person
    When the person adds the meal type "Pasta"
    Then it is refused with "CONFLICT"

  Scenario: The owner assigns several meal types to a meal
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person sets the meal types of the meal to "pasta" and "vegetarian"
    Then the meal has the meal types "pasta" and "vegetarian"

  Scenario: Another person cannot change the meal types of a meal
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person sets the meal types of the meal to "pasta"
    Then it is refused with "FORBIDDEN"

  Scenario: Changing the meal types keeps the meal at the same version
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person sets the meal types of the meal to "soups"
    Then the meal is still at version 1

  Scenario: Assigning a meal type that does not exist is refused
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person sets the meal types of the meal to "not_a_type"
    Then it is refused with "VALIDATION_FAILED"

  Scenario: Searching by a meal type finds only the meals with that type
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has set the meal types of the meal to "soups"
    And the person has created the meal "Pancakes"
    When the person searches meals by the meal type "soups"
    Then the meal search finds "Porridge"

  Scenario: Searching by two meal types finds the meals with either type
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has set the meal types of the meal to "soups"
    And the person has created the meal "Pancakes"
    And the person has set the meal types of the meal to "desserts"
    And the person has created the meal "Salad"
    When the person searches meals by the meal types "soups" and "desserts"
    Then the meal search finds "Pancakes" and "Porridge"
