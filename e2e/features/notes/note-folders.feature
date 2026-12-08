# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

# Decisions: ADR 0053 section 3 (folders nest up to depth 5, a sibling name is
# unique per owner, a note is in at most one folder) and section 7 (a move
# between a personal and a family owner copies the note; mentions, tags and
# shares are not carried). ADR 0054 section 4 (a move to another owner ends
# the shares).

@module:notes
Feature: Note folders

  Notes are sorted into folders. Personal folders hold personal notes and
  family folders hold family notes. Moving a note to the other owner makes a
  copy there and removes the original.

  @wip
  Scenario: I create a personal folder
    Given Anna is signed in
    When Anna creates a personal note folder "Recipes"
    Then Anna sees the personal note folder "Recipes"

  @wip
  Scenario: I create a family folder
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    When Anna creates a note folder "Trips" in the family "Home"
    Then Ben sees the note folder "Trips" in the notes of the family "Home"

  @wip
  Scenario: I create a folder inside a folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    When Anna creates a note folder "Soups" inside "Recipes"
    Then Anna sees the note folder "Soups" inside "Recipes"

  @wip
  Scenario: Folders nest no deeper than five levels
    Given Anna is signed in
    And Anna has personal note folders nested five levels deep
    When Anna tries to create a note folder inside the deepest folder
    Then Anna is told the folders are nested too deep

  @wip
  Scenario: A folder name is unique among its siblings
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    When Anna tries to create a personal note folder "Recipes"
    Then Anna is told a note folder with this name already exists

  @wip
  Scenario: The same folder name can be used in different folders
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note folder "Trips"
    When Anna creates a note folder "Ideas" inside "Recipes"
    And Anna creates a note folder "Ideas" inside "Trips"
    Then Anna sees the note folder "Ideas" inside "Recipes"
    And Anna sees the note folder "Ideas" inside "Trips"

  @wip
  Scenario: I move a note into a folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes"
    When Anna moves the note "Pancakes" into the folder "Recipes"
    Then Anna sees the note "Pancakes" in the folder "Recipes"

  @wip
  Scenario: I move a note out of a folder
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    When Anna moves the note "Pancakes" out of its folder
    Then Anna sees the note "Pancakes" with no folder

  @wip
  Scenario: A move inside one owner keeps the note
    Given Anna is signed in
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes"
    When Anna moves the note "Pancakes" into the folder "Recipes"
    Then the note "Pancakes" keeps its content

  @wip
  Scenario: I move a personal note to the family and the note is copied
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Pancakes" with the content "Flour and eggs"
    When Anna moves the note "Pancakes" to the family "Home"
    Then Anna is told the note was moved to another owner
    And Ben sees the note "Pancakes" with the content "Flour and eggs" in the notes of the family "Home"
    And Anna sees no personal note "Pancakes"

  @wip
  Scenario: I move a family note to my personal notes and the note is copied
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a note "Pancakes" with the content "Flour and eggs" in the family "Home"
    When Anna moves the note "Pancakes" to her personal notes
    Then Anna sees the note "Pancakes" with the content "Flour and eggs" in her personal notes
    And Ben sees no note "Pancakes" in the notes of the family "Home"

  @wip
  Scenario: Tags are worked out again after a move to another owner
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note "Pancakes" with the content "Breakfast #recipes"
    When Anna moves the note "Pancakes" to the family "Home"
    Then the note "Pancakes" in the family "Home" is tagged "recipes"

  @wip
  Scenario: A move to another owner does not carry the shares
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Cara belongs to a family of her own
    And Anna has a personal note "Pancakes"
    And Anna has shared the note "Pancakes" with Cara for viewing
    When Anna moves the note "Pancakes" to the family "Home"
    Then Cara no longer sees the note "Pancakes" in her shared notes

  @wip
  Scenario: A folder moved to another owner brings its notes
    Given Anna is signed in
    And Anna and Ben are both members of the family "Home"
    And Anna has a personal note folder "Recipes"
    And Anna has a personal note "Pancakes" in the folder "Recipes"
    When Anna moves the note folder "Recipes" to the family "Home"
    Then Ben sees the note "Pancakes" in the folder "Recipes" in the notes of the family "Home"

  Scenario: I cannot move a note to a family I do not belong to
    Given Anna is signed in
    And Cara belongs to a family of her own
    And Anna has a personal note "Pancakes"
    When Anna tries to move the note "Pancakes" to the family of Cara
    Then Anna is told she is not allowed to move the note
    And Anna sees the note "Pancakes" in her personal notes
