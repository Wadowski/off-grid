# SPDX-FileCopyrightText: 2026 Dominik Wadowski
# SPDX-License-Identifier: FSL-1.1-ALv2

@module:notes @ui
Feature: The phone notes screens with the folders and the folder list

  On a phone the notes page opens on the Folders screen, which lists the personal and
  family folders with their counts and the smart views. A folder opens its folder list,
  with the pinned notes, the recent notes, search, sort, tags and a compose button.

  @screen:notes-mobile-folders
  Scenario: The Folders screen lists the personal and family folders with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    And Anna belongs to the family "Kowalski" with a folder "Groceries"
    When Anna opens the notes page on a phone
    Then the Folders screen lists the personal folder "Recipes" with a count of 2
    And the Folders screen lists the family "Kowalski" with the folder "Groceries"

  @wip @screen:notes-mobile-folders-empty
  Scenario: A person with no folders sees an empty state with a New folder action
    Given I am signed in as "Anna Kowalska", a regular member with no notes
    When Anna opens the notes page on a phone
    Then the Folders screen shows the empty state "No folders yet" under "Personal"
    And the empty state under "Personal" offers the action "New folder"
    When Anna taps New folder in the empty state under "Personal"
    Then the New folder dialog is open

  Scenario: The Folders screen shows the All Notes and Pinned cards with their counts
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal note "Lasagne" that is pinned
    When Anna opens the notes page on a phone
    Then the Folders screen shows the All Notes card with a count of 1
    And the Folders screen shows the Pinned card with a count of 1

  Scenario: The Folders screen shows the Archived row
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a phone
    Then the Folders screen shows the Archived row

  Scenario: The Folders screen shows the Trash row
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a phone
    Then the Folders screen shows the Trash row

  Scenario: The Folders screen action bar sits above the bottom navigation bar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has enough personal folders to scroll the Folders screen
    When Anna opens the notes page on a phone
    Then the Folders screen action bar is above the bottom navigation bar

  Scenario: The Folders screen action bar stays above the bottom navigation bar after scrolling to the end
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has enough personal folders to scroll the Folders screen
    When Anna opens the notes page on a phone
    And Anna scrolls the Folders screen to the end
    Then the Folders screen action bar is above the bottom navigation bar

  Scenario: The folder list action bar sits above the bottom navigation bar
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    When Anna opens the folder "Recipes" on a phone
    Then the folder list action bar is above the bottom navigation bar

  Scenario: The Folders screen action bar rests at the bottom of the screen when there are few folders
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a phone
    Then the Folders screen action bar rests at the bottom of the visible area

  Scenario: The folder list action bar rests at the bottom of the screen when the folder has few notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    When Anna opens the folder "Recipes" on a phone
    Then the folder list action bar rests at the bottom of the visible area

  Scenario: On a tablet the Folders screen action bar rests at the bottom of the screen
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a tablet
    Then the Folders screen action bar rests at the bottom of the visible area

  Scenario: On a tablet the folder list action bar rests at the bottom of the screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    When Anna opens the folder "Recipes" on a tablet
    Then the folder list action bar rests at the bottom of the visible area

  Scenario: On a tablet the Folders screen cards use the full width in more than two columns
    Given I am signed in as "Anna Kowalska", a regular member
    When Anna opens the notes page on a tablet
    Then the Folders screen collection cards are laid out in more than two columns

  Scenario: Opening a folder shows its folder list with the title, count and owner
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with two notes
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    Then the folder list title reads "Recipes"
    And the folder list subtitle reads "2 notes - Personal"

  Scenario: Going back from the folder list returns to the Folders screen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    And Anna goes back to the Folders screen
    Then the Folders screen is shown

  Scenario: The folder list shows a pinned note with its checklist progress
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    And Anna has a pinned personal note "Lasagne" in the folder "Recipes" with three to-dos, two of them done
    And Anna has a personal note "Soup" in the folder "Recipes"
    When Anna opens the notes page on a phone
    And Anna opens the folder "Recipes" on the Folders screen
    Then the folder list shows the pinned note "Lasagne" with the progress "2 of 3 items done"
    And the recent notes list shows "Soup"
    And the recent notes list does not show "Lasagne"

  Scenario: Searching in a folder shows only the matching notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna searches the folder for "Lasagne"
    Then the folder list shows only the note "Lasagne"

  Scenario: A search without a match shows the empty search line
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna searches the folder for "Tiramisu"
    Then the folder list shows the line "No notes match your search"

  Scenario: Sorting by oldest created puts the first created note first
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup" in that order
    When Anna opens the folder "Recipes" on a phone
    And Anna sorts the notes by oldest created
    Then the folder list shows "Lasagne" before "Soup"

  @wip
  Scenario: The sort label opens the sort options with the current one marked
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna opens the sort options from the sort label
    Then the sort options show "Recently updated" as the marked option

  @wip
  Scenario: The sort label shows the sort that was chosen
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna sorts the notes by oldest created
    Then the sort label shows "Oldest created"

  @wip
  Scenario: The notes header has one sort control and no separate sort icon
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    Then the notes header has one sort control labelled "Recently updated" with no more options icon

  Scenario: The filter button sits in the same row as the sort control
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    Then the filter button is in the same row as the sort control
    And the folder list action bar has no filter button

  Scenario: The filter button opens the filters sheet
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the notes "Lasagne" and "Soup"
    When Anna opens the folder "Recipes" on a phone
    And Anna opens the filters from the filter button
    Then the filters sheet is shown

  Scenario: The filter button is not shown in the trash
    Given Anna is signed in on a phone
    And Anna has a personal note "Soup"
    And Anna has deleted the note "Soup"
    When Anna opens the trash screen on the phone
    Then the folder list shows no filter button

  Scenario: Selecting a tag pill filters the list to that tag and keeps the filter after a reload
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal note "Lasagne" tagged "#recipes"
    And Anna has a personal note "Soup" without a tag
    When Anna opens the folder "All Notes" on a phone
    And Anna selects the tag pill "#recipes"
    Then the folder list shows only the note "Lasagne"
    When Anna reloads the notes page
    Then the folder list shows only the note "Lasagne"

  Scenario: Deselecting a tag pill shows all notes again
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal note "Lasagne" tagged "#recipes"
    And Anna has a personal note "Soup" without a tag
    When Anna opens the folder "All Notes" on a phone
    And Anna selects the tag pill "#recipes"
    And Anna deselects the tag pill "#recipes"
    Then the folder list shows the notes "Lasagne" and "Soup"

  @wip
  Scenario: The view toggle in the folder list header switches the recent notes from the grid to a list
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    Then the recent notes are shown as cards
    When Anna switches the notes to the list view
    Then the recent notes are shown as rows

  @wip
  Scenario: The notes view toggle sits in the folder list header, not next to the sort control
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    Then the view toggle is in the folder list header
    And the sort control row has no view toggle

  Scenario: Compose creates a note in the folder and opens it
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the folder "Recipes" on a phone
    And Anna selects New note
    Then the new note opens in the folder "Recipes"
    And the new note is saved in the folder "Recipes"

  Scenario: A new note on the phone opens in Raw
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the folder "Recipes" on a phone
    And Anna selects New note
    Then the new note opens in the folder "Recipes"
    And Anna sees the new note in Raw with an editable source
    And Anna sees the formatting toolbar directly above the tab bar

  Scenario: A new note from the Folders screen compose button opens in Raw
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the notes page on a phone
    And Anna selects New note on the Folders screen
    Then Anna sees the new note in Raw with an editable source

  @screen:notes-mobile-empty
  Scenario: A folder with no notes shows its empty line
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes"
    When Anna opens the folder "Recipes" on a phone
    Then the folder list shows the line "No notes here yet"

  @screen:notes-mobile-loading
  Scenario: The folder list shows a loading skeleton while its notes load
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal folder "Recipes" with the note "Soup"
    And the folder notes load slowly
    When Anna opens the folder "Recipes" on a phone
    Then the folder list shows a loading skeleton
    When the notes requests finish loading
    Then the folder list shows the note "Soup"

  Scenario: A failed folder list load shows an error and Retry loads the notes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal folder "Recipes" with the note "Soup"
    And the next folder notes request fails
    When Anna opens the folder "Recipes" on a phone
    Then the folder list shows the error "Could not load notes"
    When Anna selects Retry on the folder list
    Then the folder list shows the note "Soup"

  Scenario: A note row date does not overlap its actions button
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna prefers the list view
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone
    Then the date of the note "Soup" does not overlap its actions button

  @a11y
  Scenario: The Folders screen has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the notes page on a phone in the light theme
    Then the Folders screen has no accessibility violations
    When Anna opens the notes page on a phone in the dark theme
    Then the Folders screen has no accessibility violations

  @a11y
  Scenario: The folder list has no accessibility violations in light and dark themes
    Given I am signed in as "Anna Kowalska", a regular member
    And Anna has a personal folder "Recipes" with the note "Soup"
    When Anna opens the folder "Recipes" on a phone in the light theme
    Then the folder list has no accessibility violations
    When Anna opens the folder "Recipes" on a phone in the dark theme
    Then the folder list has no accessibility violations
