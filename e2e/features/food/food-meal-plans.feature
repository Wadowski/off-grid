# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Food meal plans

  Scenario: A person plans a meal for a day and gets the default time of its food type
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person plans the meal for "2026-03-01" as "breakfast"
    Then it is created
    And the planned meal starts at "08:00" for 30 minutes

  Scenario: A person plans a meal at a chosen time
    Given a signed-in person
    And the person has created the meal "Porridge"
    When the person plans the meal for "2026-03-01" as "lunch" at "12:30"
    Then the planned meal starts at "12:30" for 45 minutes

  Scenario: Two meals on the same day share one plan
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "breakfast"
    When the person plans the meal for "2026-03-01" as "dinner"
    Then the plan for "2026-03-01" has 2 items

  Scenario: A person moves a planned meal to another food type
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the person moves the planned meal to the food type "dinner"
    Then the planned meal is a "dinner" on "2026-03-01"

  Scenario: A person moves a planned meal to another day
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the person moves the planned meal to the day "2026-03-05"
    Then the planned meal is a "lunch" on "2026-03-05"
    And the day "2026-03-01" has no planned meals

  Scenario: A person marks a planned meal as cooked
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the person marks the planned meal as "cooked"
    Then the planned meal has the status "cooked"

  Scenario: A person removes a planned meal
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the person removes the planned meal
    Then the day "2026-03-01" has no planned meals

  Scenario: The range query returns the plans of the range in date order
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-02" as "dinner"
    And the person has planned the meal for "2026-03-01" as "lunch"
    And the person has planned the meal for "2026-04-01" as "breakfast"
    When the person asks for the plans from "2026-03-01" to "2026-03-31"
    Then the plans are on the days "2026-03-01,2026-03-02"

  Scenario: A range longer than 62 days is refused
    Given a signed-in person
    When the person asks for the plans from "2026-01-01" to "2026-04-01"
    Then it is refused with "VALIDATION_FAILED"

  Scenario: A planned meal keeps its version and says that a newer one exists
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    And the person has published a new version titled "Creamy porridge"
    When the person asks for the plans from "2026-03-01" to "2026-03-01"
    Then the planned meal is at version 1 with a newer version available

  Scenario: A person switches a planned meal to the newer version
    Given a signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    And the person has published a new version titled "Creamy porridge"
    When the person switches the planned meal to version 2
    And the person asks for the plans from "2026-03-01" to "2026-03-01"
    Then the planned meal is at version 2 with no newer version

  Scenario: Another person cannot see a plan
    Given a signed-in person
    And another signed-in person
    And the person has created the meal "Porridge"
    And the person has planned the meal for "2026-03-01" as "lunch"
    When the other person asks for the plans from "2026-03-01" to "2026-03-01"
    Then the plans are empty

  Scenario: Planning an unknown meal is refused
    Given a signed-in person
    When the person plans an unknown meal for "2026-03-01" as "lunch"
    Then it is refused with "NOT_FOUND"
