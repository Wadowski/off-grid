# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0066 section 9 (suggestions come only from live, visible items
# in live lists of the same type, excluding the current list and trashed items;
# results are de-duplicated and ranked by prefix match first).

@module:lists @ui
Feature: Item suggestions

  While a person types an item, the app suggests items from other lists of the
  same type. A suggestion never shows an item from a list the person cannot see.

  Scenario: Suggestions come only from lists of the same type
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal general list "Chores" with the item "Oat cleaning"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    Then Anna is suggested the item "Oat milk"
    And Anna is not suggested the item "Oat cleaning"

  @screen:lists-desktop-suggestions
  Scenario: I add a suggested item to my list
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    And Anna chooses the suggestion "Oat milk"
    Then Anna sees the item "Oat milk" on the list "Party"
    And the add field is focused and empty
    And Anna is shown no suggestions

  Scenario: Suggestions never show items from a list I cannot see
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Cara has a personal shopping list "Garden" with the item "Oat seed"
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    Then Anna is suggested the item "Oat milk"
    And Anna is not suggested the item "Oat seed"

  Scenario: Pressing Enter adds the first suggestion
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    And Anna presses Enter once "Oat milk" is suggested
    Then Anna sees the item "Oat milk" on the list "Party"
    And the list "Party" does not have the item "oat"

  Scenario: I add another suggestion with the arrow keys
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Weekend" with the item "Oat milk"
    And Anna has a personal shopping list "Bakery" with the item "Oat bread"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    And Anna moves down to the suggestion "Oat bread" and presses Enter
    Then Anna sees the item "Oat bread" on the list "Party"
    And the list "Party" does not have the item "Oat milk"

  Scenario: I add my own text after closing the suggestions
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    And Anna closes the suggestions for "Oat milk" with Escape
    And Anna presses Enter in the add field
    Then Anna sees the item "oat" on the list "Party"
    And the list "Party" does not have the item "Oat milk"

  Scenario: I tap a suggestion on my phone
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party" on a phone
    And Anna taps the suggestion "Oat milk"
    Then the list detail shows the item "Oat milk"
    And the add field is focused and empty

  @screen:lists-mobile-suggestions
  Scenario: I add my own text on my phone while suggestions are shown
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party" on a phone
    And Anna taps the button that adds "oat" as typed
    Then the list detail shows the item "oat"
    And the add field is focused and empty
    And the list "Party" does not have the item "Oat milk"

  Scenario: No suggestions are shown when nothing matches
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "bananas" into the list "Party"
    Then Anna is shown no suggestions

  Scenario: The suggestions follow the text as it changes
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Bakery" with the item "Oat bread"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    Then Anna is suggested the item "Oat milk"
    And Anna is suggested the item "Oat bread"
    When Anna types on to "oat b"
    Then Anna is suggested the item "Oat bread"
    And Anna is not suggested the item "Oat milk"

  @a11y
  Scenario Outline: The open suggestions are accessible
    Given Anna is signed in
    And Anna belongs to a family of her own
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has a personal shopping list "Party"
    When Anna types the item "oat" into the list "Party"
    Then Anna is suggested the item "Oat milk"
    And the open overlay has no serious accessibility violations in the <theme> theme

    Examples:
      | theme |
      | light |
      | dark  |
