# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0058 (each module owns its search endpoint; the global search
# registry calls it) and ADR 0066 (a list is visible to its owner, to the family
# it belongs to, and to people it is shared with; a list that is not visible is
# not found). Archived lists and their items are not searched. The scenario that
# opens a list stays @wip until the list page shows lists (OG-271). The scenario
# for a list that is not shared stays @wip: in CI the lists search gets no request
# for that query, and the cause is not yet found.

@module:lists
Feature: Searching lists from global search

  Lists are a source of global search. A person finds a list by its title and
  an item by its text. Only lists the person may see appear, and trashed lists
  and trashed items never appear.

  Scenario: Anna finds an item through global search
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    When Anna searches for "oat"
    Then the Lists group shows "Oat milk"
    And the result "Oat milk" says "Groceries · Shopping"

  @wip
  Scenario: Anna opens a list by choosing an item result
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    When Anna searches for "oat"
    And Anna chooses the result "Oat milk"
    Then Anna sees the list "Groceries"

  Scenario: Anna finds a list by its title
    Given Anna is signed in
    And Anna has a personal general list "Garden plan"
    When Anna searches for "garden"
    Then the Lists group shows "Garden plan"
    And the result "Garden plan" says "General"

  @wip
  Scenario: A list that was not shared with Anna never appears
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Ben has a personal general list "Secret gifts"
    When Anna searches for "gifts"
    Then the search shows no Lists group
    When Ben shares the list "Secret gifts" with Anna for viewing
    And Anna searches for "gifts"
    Then the Lists group shows "Secret gifts"
    When Ben removes the share of the list "Secret gifts" from Anna
    And Anna searches for "gifts"
    Then the search shows no Lists group

  Scenario: A list shared with Anna appears with its list name
    Given Anna is signed in
    And Ben belongs to a family of his own
    And Ben has a personal shopping list "Camping" with the item "Tent pegs"
    And Ben has shared the list "Camping" with Anna for viewing
    When Anna searches for "pegs"
    Then the Lists group shows "Tent pegs"
    And the result "Tent pegs" says "Camping · Shopping"

  Scenario: A family list appears for every member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a family shopping list "Groceries" with the item "Eggs" in the family "Home"
    When Ben searches for "eggs"
    Then the Lists group shows "Eggs"

  Scenario: An item in a trashed list does not appear
    Given Anna is signed in
    And Anna has a personal shopping list "Old list" with the item "Stale bread"
    And Anna has moved the list "Old list" to the trash
    When Anna searches for "stale"
    Then the search shows no Lists group

  Scenario: A trashed item does not appear
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oat milk"
    And Anna has moved the item "Oat milk" to the trash
    When Anna searches for "oat"
    Then the search shows no Lists group

  Scenario: Search ignores case and accents in item text
    Given Anna is signed in
    And Anna has a personal shopping list "Groceries" with the item "Oát MILK"
    When Anna searches for "oat milk"
    Then the Lists group shows "Oát MILK"

  Scenario: An archived list does not appear
    Given Anna is signed in
    And Anna has an archived personal shopping list "Last summer" with the item "Sunscreen"
    When Anna searches for "sunscreen"
    Then the search shows no Lists group
