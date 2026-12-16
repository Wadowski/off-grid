# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes
Feature: Creating a note from the desktop notes list

  The notes list has a New note button at its top. It creates a note in the folder
  that is open and opens the new note in the editor.

  Scenario: New note in the list creates a note in the open folder and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna selects New note in the notes list
    Then the new note opens in the folder "Recipes"
    And the new note is saved in the folder "Recipes"

  @wip
  Scenario: A new note opens in Raw so Anna can type at once
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna selects New note in the notes list
    Then the new note opens in the folder "Recipes"
    And Anna sees the new note in Raw with an editable source

  @wip
  Scenario: The mode toggle still switches a new note to Preview and back to Raw
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna selects New note in the notes list
    And Anna switches the note to Preview
    Then Anna sees the note in Preview
    When Anna switches the note to Raw
    Then Anna sees the new note in Raw with an editable source

  @a11y
  @wip
  Scenario: The raw editor of a new note has an accessible name, takes focus and lets Tab leave it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna selects New note in the notes list
    Then the raw editor of the note has an accessible name and is focused
    When Anna presses Tab
    Then the raw editor of the note is no longer focused
