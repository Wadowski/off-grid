# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: The phone notes screens with the folders and the folder list

  On a phone the notes page opens on the Folders screen, which lists the personal and
  family folders with their counts and the smart views. A folder opens its folder list,
  with the pinned notes, the recent notes, search, sort, tags and a compose button.

  @wip @screen:notes-mobile-folders
  Scenario: The Folders screen lists the personal and family folders with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    And Anna belongs to the family "Kowalski" with a folder "Groceries"
    When Anna opens the notes page on a phone
    Then the Folders screen lists the personal folder "Recipes" with a count of 2
    And the Folders screen lists the family "Kowalski" with the folder "Groceries"

  @wip
  Scenario: The Folders screen shows the All Notes and Pinned cards with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" that is pinned
    When Anna opens the notes page on a phone
    Then the Folders screen shows the All Notes card with a count of 1
    And the Folders screen shows the Pinned card with a count of 1

  @wip
  Scenario: The Folders screen shows the Shared with me placeholder and the Archived and Trash rows
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a phone
    Then the Folders screen shows the "Shared with me" placeholder line
    And the Folders screen shows the Archived and Trash rows

  @wip
  Scenario: Opening a folder shows its folder list with the title, count and owner
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    Then the folder list title reads "Recipes"
    And the folder list subtitle reads "2 notes - Personal"

  @wip
  Scenario: Going back from the folder list returns to the Folders screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    And Anna goes back to the Folders screen
    Then the Folders screen is shown

  @wip
  Scenario: The folder list shows a pinned note with its checklist progress and the recent notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with a pinned note "Lasagne" that has three to-dos, one open
    And Anna has a personal folder "Recipes" with a note "Soup"
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    Then the folder list shows the pinned note "Lasagne" with the progress "2 of 3 items done"
    And the recent notes list shows "Soup" and does not repeat "Lasagne"

  @wip
  Scenario: Searching in a folder shows only the matching notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna searches the folder for "Lasagne"
    Then the folder list shows the note "Lasagne" only

  @wip
  Scenario: A search without a match shows the empty search line
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna searches the folder for "Tiramisu"
    Then the folder list shows the line "No notes match your search"

  @wip
  Scenario: Sorting by oldest created reverses the order
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup" in that order
    When Anna opens the folder "Recipes" on a phone
    And Anna sorts the notes by oldest created
    Then the folder list shows "Lasagne" before "Soup"

  @wip
  Scenario: Selecting a tag pill filters the list and keeps the tag in the address
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" tagged "#recipes" and a note "Soup" without a tag
    When Anna opens the folder "All Notes" on a phone
    And Anna selects the tag pill "#recipes"
    Then the folder list shows the note "Lasagne" only
    And the address contains the tag "recipes"
    When Anna selects the tag pill "#recipes"
    Then the folder list shows the notes "Lasagne" and "Soup"

  @wip
  Scenario: The grid toggle switches the recent notes between a list and a grid
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna switches the notes to the grid view
    Then the recent notes are shown as cards

  @wip
  Scenario: Compose creates a note in the folder and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the folder "Recipes" on a phone
    And Anna selects New note
    Then the address shows a note inside the folder "Recipes"

  @wip @screen:notes-mobile-empty
  Scenario: A folder with no notes shows its empty line
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with no notes
    When Anna opens the folder "Recipes" on a phone
    Then the folder list shows the line "No notes here yet"

  @wip
  Scenario: The folder list shows a loading skeleton, and a failed load recovers with Retry
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    And the notes requests fail once
    When Anna opens the folder "Recipes" on a phone
    Then the folder list shows the error "Could not load notes"
    When Anna selects Retry on the folder list
    Then the folder list shows the note "Soup"

  @wip @a11y
  Scenario: The phone notes screens have no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone in the light theme
    Then the folder list has no accessibility violations
    When Anna opens the folder "Recipes" on a phone in the dark theme
    Then the folder list has no accessibility violations
