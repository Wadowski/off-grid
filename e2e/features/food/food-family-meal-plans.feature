# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:food
Feature: Family meal plans

  A family plans its meals together. Every member can change the family plan
  unless a family admin lets them only view it.

  Background:
    Given a signed-in person
    And another signed-in person
    And the two people are in one family
    And the person has created the meal "Porridge"

  Scenario: A person creates a family plan and another member reads it
    When the person plans the meal for the family on "2026-03-01" as "dinner"
    Then the other person sees "Porridge" in the family plan of "2026-03-01"

  Scenario: A family meal stays out of a person's own plan by default
    When the person plans the meal for the family on "2026-03-01" as "dinner"
    Then the person has nothing in their own plan of "2026-03-01"
    And the other person sees "Porridge" in the family plan of "2026-03-01"

  Scenario: A person and their family each have a plan on the same day
    Given the person has planned the meal for "2026-03-01" as "lunch"
    When the person plans the meal for the family on "2026-03-01" as "dinner"
    Then the person has both an own plan and a family plan on "2026-03-01"

  Scenario: A member assigns a meal to chosen members
    When the person plans the meal for the family on "2026-03-01" as "dinner" for the other person
    Then the family meal of "2026-03-01" is eaten by the other person only

  Scenario: A member gives one person their own number of servings
    When the person plans the meal for the family on "2026-03-01" as "dinner" with 2.5 servings for the other person
    Then the family meal of "2026-03-01" gives the other person 2.5 servings

  Scenario: A person outside the family cannot be chosen to eat a meal
    Given the other person has left the family
    When the person plans the meal for the family on "2026-03-01" as "dinner" for the other person
    Then it is refused with "VALIDATION_FAILED"

  Scenario: A personal meal has no chosen members
    When the person plans a meal only for themselves on "2026-03-01" as "dinner" for the other person
    Then it is refused with "VALIDATION_FAILED"

  Scenario: A member changes who eats a meal
    Given the person plans the meal for the family on "2026-03-01" as "dinner" for the other person
    When the person changes the family meal to be eaten by the person
    Then the family meal of "2026-03-01" is eaten by the person only

  Scenario: A meal with no chosen members is for everyone
    When the person plans the meal for the family on "2026-03-01" as "dinner"
    Then the family meal of "2026-03-01" is eaten by everyone

  Scenario: A member who can only view reads the family plan but cannot change it
    Given the person has planned the family meal for "2026-03-01" as "dinner"
    And the person lets the other person only view the family plan
    When the other person plans the meal for the family on "2026-03-02" as "lunch"
    Then it is refused with "FORBIDDEN"
    When the other person removes the family meal of "2026-03-01"
    Then it is refused with "FORBIDDEN"
    And the other person sees "Porridge" in the family plan of "2026-03-01"

  Scenario: A person who left the family cannot read or change the plan
    Given the person has planned the family meal for "2026-03-01" as "dinner"
    And the other person has left the family
    When the other person asks for the family plan of "2026-03-01"
    Then it is refused with "FORBIDDEN"
    When the other person plans the meal for the family on "2026-03-02" as "lunch"
    Then it is refused with "FORBIDDEN"
