# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 9 (suggestions come only from live, visible items
# in live lists of the same type, excluding the current list and trashed items;
# results are de-duplicated and ranked by prefix match first). The API behaviour is proven by
# integration tests in modules/lists; these scenarios stay @wip until the web app (OG-280).

@module:lists
Feature: Item suggestions

  While a person types an item, the app suggests items from other lists of the
  same type. A suggestion never shows an item from a list the person cannot see.

  @wip
  Scenario: Suggestions come only from lists of the same type
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal general list "Chores" with the item "Oat cleaning"
    And Anna has a personal shopping list "Party" with no items
    When Anna types "oat" as an item on the list "Party"
    Then Anna is suggested the item "Oat milk"
    And Anna is not suggested the item "Oat cleaning"

  @wip
  Scenario: I add a suggested item to my list
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party" with no items
    When Anna types "oat" as an item on the list "Party"
    And Anna chooses the suggestion "Oat milk"
    Then Anna sees the item "Oat milk" on the list "Party"

  @wip
  Scenario: Suggestions never show items from a list I cannot see
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Cara has a personal shopping list "Garden" with the item "Oat seed"
    And Anna has a personal shopping list "Party" with no items
    When Anna types "oat" as an item on the list "Party"
    Then Anna is not suggested the item "Oat seed"

