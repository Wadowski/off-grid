# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 1 (a list has one owner; a personal list is visible
# to its owner only) and section 2 (list types general and shopping, with their
# statuses).

@module:lists
Feature: Creating lists

  A person creates a list for themselves or for their family. A list has a
  title and a type. The type decides the statuses its items can have.

  @wip
  Scenario: I create a general list
    Given Anna is signed in
    When Anna creates a general list "Books to read"
    Then Anna sees the list "Books to read" in her lists
    And the list "Books to read" is of type general

  @wip
  Scenario: I create a shopping list
    Given Anna is signed in
    When Anna creates a shopping list "Groceries"
    Then Anna sees the list "Groceries" in her lists
    And the list "Groceries" is of type shopping

  @wip
  Scenario: A personal list is not visible to other people
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Anna has a personal shopping list "Groceries"
    When Ben opens his lists
    Then Ben sees no list "Groceries"

