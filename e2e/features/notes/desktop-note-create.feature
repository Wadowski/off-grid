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
