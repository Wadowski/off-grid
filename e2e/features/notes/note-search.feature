# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: search is not fixed by an ADR; OG-236 decides it and these
# scenarios state only what OG-226 lists (search within notes). ADR 0053
# section 1 (a note that is not visible is not found) and section 4 (a trashed
# note is hidden).

@module:notes
Feature: Searching notes

  A person searches the notes they can see by title and by text. A search
  never finds a note that the person cannot see.

  @wip
  Scenario: I find a note by its title
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has a personal note "Pancakes" with the content "Flour and eggs"
    When Anna searches her notes for "Gift"
    Then the search finds the note "Gift ideas"
    And the search does not find the note "Pancakes"

  @wip
  Scenario: I find a note by its text
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has a personal note "Pancakes" with the content "Flour and eggs"
    When Anna searches her notes for "eggs"
    Then the search finds the note "Pancakes"
    And the search does not find the note "Gift ideas"

  @wip
  Scenario: A search with no match shows an empty result
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Anna searches her notes for "zebra"
    Then the search finds no notes

  @wip
  Scenario: A search finds family notes for every member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Weekly menu" with the content "Pasta" in the family "Home"
    When Ben searches his notes for "Pasta"
    Then the search finds the note "Weekly menu"

  @wip
  Scenario: A search does not find a trashed note
    Given Anna is signed in
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    And Anna has deleted the note "Gift ideas"
    When Anna searches her notes for "spoon"
    Then the search finds no notes

  @wip
  Scenario: A search does not find a personal note of a family member
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Gift ideas" with the content "Wooden spoon"
    When Ben searches his notes for "spoon"
    Then the search finds no notes

  @wip
  Scenario: A search does not find a note of another family
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a note "Weekly menu" with the content "Pasta" in the family "Home"
    When Cara searches her notes for "Pasta"
    Then the search finds no notes
