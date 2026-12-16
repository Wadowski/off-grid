# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: The desktop notes shell with the collections rail

  The notes page shows three panes side by side on a desktop screen: the collections
  rail, the list of notes and the editor. The rail lists the person's personal views and
  folders, each family's folders, the tags and the Trash. The selected collection stays
  in the address, so the browser's back and forward buttons and a reload keep it.

  @screen:notes-desktop-shell
  Scenario: The notes page shows the personal views and Trash in the collections rail
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a desktop screen
    Then the collections rail lists the personal views "All Notes", "Pinned" and "Archived"
    And the collections rail lists "Trash"
    And the notes page shows no end-to-end encryption or vault sync text

  Scenario: A personal folder appears in the rail with its live note count
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes, one of them archived
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows the folder "Recipes" with a count of 1

  Scenario: Each family has its own section with its folders
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna belongs to the family "Kowalski" with a folder "Groceries"
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows a section for the family "Kowalski"
    And the family section for "Kowalski" lists the folder "Groceries"

  Scenario: The tag cloud lists the tags of the selected owner with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note tagged "#recipes"
    When Anna opens the notes page on a desktop screen
    Then the collections rail lists the tag "#recipes" with a count of 1

  @wip
  Scenario: Opening a folder selects it in the rail
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    Then the collections rail marks "Recipes" as the selected collection
    And the list pane heading reads "Recipes"

  Scenario: Back and forward return to the previous collection
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen
    And Anna opens the folder "Recipes" in the collections rail
    And Anna goes back in the browser
    Then the collections rail marks "All Notes" as the selected collection
    When Anna goes forward in the browser
    Then the collections rail marks "Recipes" as the selected collection

  Scenario: A note in the address stays selected after a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a note "Lasagne"
    When Anna opens the note "Lasagne" in the folder "Recipes" on a desktop screen
    And Anna reloads the notes page
    Then the editor pane shows the note "Lasagne"

  Scenario: A person with no folders and no tags sees the empty lines
    Given I am signed in as "Anna Kowalska", a regular member with no notes
    When Anna opens the notes page on a desktop screen
    Then the personal section shows the empty state "No folders yet" with the helper "Folders keep your notes organized. Create one to get started."
    And the tags section shows the line "No tags yet. Write #tag in a note to add one."

  @screen:notes-desktop-loading
  Scenario: The rail shows a loading skeleton while its data loads, then the entries
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    And the notes collections load slowly
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows a loading skeleton
    When the notes requests finish loading
    Then the collections rail lists the folder "Recipes"

  Scenario: A failed rail load shows an error and Retry loads the entries
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    And the notes collections fail to load once
    When Anna opens the notes page on a desktop screen
    Then the collections rail shows the error "Could not load collections"
    When Anna selects Retry in the collections rail
    Then the collections rail lists the folder "Recipes"

  @screen:notes-new-folder-dialog
  Scenario: Creating a folder from the New Folder button adds it to the rail
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a desktop screen
    And Anna creates a folder named "Travel" from the New Folder button
    Then the collections rail lists the folder "Travel"

  @a11y
  Scenario: The rail can be used with the keyboard only
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a sub-folder "Soups"
    When Anna opens the notes page on a desktop screen
    And Anna moves through the collections rail with the keyboard to the folder "Recipes"
    And Anna opens the focused collection with the keyboard
    Then the collections rail marks "Recipes" as the selected collection

  @a11y
  Scenario: The notes page has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a desktop screen in the light theme
    Then the notes page has no accessibility violations
    When Anna opens the notes page on a desktop screen in the dark theme
    Then the notes page has no accessibility violations

  @wip
  Scenario Outline: The notes page fits the available width on a desktop screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Weeknight plan"
    When Anna opens the note "Weeknight plan" on a desktop screen of <width> pixels
    Then the notes page does not scroll sideways
    And the note editor pane, its toolbar and its header actions are inside the screen

    Examples:
      | width |
      | 1024  |
      | 1280  |
      | 1440  |

  Scenario: On a phone the notes page shows the folders screen
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a phone
    Then the Folders screen is shown
    And the collections rail is not shown
    And the notes list pane is not shown
    And the note editor pane is not shown
