# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Food meals

  Scenario: A person creates a meal with an ingredient
    Given a signed-in person
    When the person creates the meal "Porridge" with the ingredient "Oats"
    Then the meal is created as version 1 by the person

  Scenario: Another person opens a meal
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person opens the meal
    Then the meal is shown as "Porridge" at version 1

  Scenario: The owner publishes a new version and it becomes the current one
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person publishes a new version titled "Creamy porridge"
    Then the published version is number 2
    And the person sees the meal as "Creamy porridge" at version 2

  Scenario: An older version is unchanged after a new one is published
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has published a new version titled "Creamy porridge"
    When the person opens version 1 of the meal
    Then the version is titled "Porridge" and has 1 ingredient

  Scenario: Another person cannot publish a version
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person publishes a new version titled "Mine"
    Then it is refused with "FORBIDDEN"

  Scenario: A publish based on an old version is refused
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has published a new version titled "Creamy porridge"
    When the person publishes a new version titled "Thick porridge" based on version 1
    Then it is refused with "VERSION_CONFLICT"

  Scenario: Another person forks a version into their own meal
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person forks version 1 of the meal
    Then the forked meal belongs to the other person at version 1 and was forked from version 1
    And the person sees the meal as "Porridge" at version 1

  Scenario: The fork of an older version carries that version's content
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    And the person has published a new version titled "Creamy porridge"
    When the other person forks version 1 of the meal
    Then the forked meal is titled "Porridge"

  Scenario: The owner archives a meal and it leaves the search
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person archives the meal
    Then searching meals for "Porridge" finds no meal
    And searching meals for "Porridge" with archived meals finds "Porridge"

  Scenario: An archived meal can still be opened
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    And the person has archived the meal
    When the other person opens the meal
    Then the meal is shown as "Porridge" at version 1

  Scenario: An archived meal can still be forked
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    And the person has archived the meal
    When the other person forks version 1 of the meal
    Then the forked meal is titled "Porridge"

  Scenario: Another person cannot archive a meal
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    When the other person archives the meal
    Then it is refused with "FORBIDDEN"

  Scenario: A new version of an archived meal is refused
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has archived the meal
    When the person publishes a new version titled "Creamy porridge"
    Then it is refused with "CONFLICT"

  Scenario: A meal with an unknown ingredient is refused
    Given a signed-in person
    When the person creates a meal with an ingredient that does not exist
    Then it is refused with "VALIDATION_FAILED"

  Scenario: Searching finds a meal by part of its title
    Given a signed-in person
    And the person has created the meal "Blueberry porridge"
    And the person has created the meal "Pancakes"
    Then searching meals for "berry" finds "Blueberry porridge"

  Scenario: A request without a session cannot create a meal
    When a request without a session creates a meal
    Then it is refused with "UNAUTHENTICATED"
